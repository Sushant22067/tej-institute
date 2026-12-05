"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

declare global {
  interface Window {
    gapi?: {
      load: (
        api: string,
        options: {
          callback: () => void;
          onerror: () => void;
          timeout: number;
          ontimeout: () => void;
        }
      ) => void;
    };
    google?: {
      picker?: {
        ViewId: { DOCS: string };
        Action: { CANCEL: string; PICKED: string };
        DocsView: new (viewId: string) => {
          setIncludeFolders: (value: boolean) => {
            setSelectFolderEnabled: (value: boolean) => {
              setMimeTypes: (value: string) => unknown;
            };
          };
        };
        PickerBuilder: new () => {
          setDeveloperKey: (value: string) => unknown;
          setOAuthToken: (value: string) => unknown;
          setTitle: (value: string) => unknown;
          addView: (value: unknown) => unknown;
          setSelectableMimeTypes: (value: string) => unknown;
          setCallback: (
            cb: (data: {
              action: string;
              docs?: { id?: string; name?: string; mimeType?: string; size?: number }[];
            }) => void
          ) => unknown;
          setAppId: (value: string) => unknown;
          build: () => { setVisible: (value: boolean) => void };
        };
      };
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (res: { error?: string; access_token?: string }) => void;
            error_callback: () => void;
          }) => { requestAccessToken: (opts: { prompt: string }) => void };
        };
      };
    };
  }
}

const GOOGLE_DRIVE_READONLY_SCOPE =
  "https://www.googleapis.com/auth/drive.readonly";
const MAX_RESOURCE_FILE_SIZE = 250 * 1024 * 1024;
const ALLOWED_RESOURCE_MIME_TYPES = new Set([
  "application/pdf",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

function loadExternalScript(id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing?.dataset.loaded === "true") return resolve();
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Unable to load Google Drive Picker scripts.")),
        { once: true }
      );
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(
        new Error(
          "Unable to load Google Drive Picker. Check your Google API configuration."
        )
      );
    };
    document.head.appendChild(script);
  });
}

function loadPickerApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.gapi) {
      return reject(new Error("Google API library did not load."));
    }
    window.gapi.load("picker", {
      callback: () => resolve(),
      onerror: () => reject(new Error("Unable to initialize Google Picker.")),
      timeout: 10000,
      ontimeout: () =>
        reject(new Error("Google Picker initialization timed out.")),
    });
  });
}

type ResourceType = "VIDEO" | "NOTES" | "DPP" | "PYQ";
type AccessLevel = "PUBLIC" | "LOGIN_REQUIRED" | "ENROLLED_ONLY";

type Student = {
  id: string;
  studentCode: string | null;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    mobile: string;
    status: string;
  };
};

type Resource = {
  id: string;
  title: string;
  description: string | null;
  type: ResourceType;
  accessLevel: AccessLevel;
  active: boolean;
  course: {
    id: string;
    name: string;
    slug: string;
  };
  chapter: {
    id: string;
    number: number;
    title: string;
    subject: {
      id: string;
      name: string;
      slug: string;
    };
  };
  recipients: {
    id: string;
    student: {
      id: string;
      user: {
        id: string;
        name: string | null;
        email: string | null;
        mobile: string;
      };
    };
  }[];
};

type Course = {
  id: string;
  name: string;
  slug: string;
};

type Subject = {
  id: string;
  name: string;
  slug: string;
  courseId: string;
};

type Chapter = {
  id: string;
  number: number;
  title: string;
  slug: string;
  subjectId: string;
};

const TYPE_CONFIG: Record<
  ResourceType,
  { label: string; tag: string; classes: string }
> = {
  VIDEO: {
    label: "Video",
    tag: "VIDEO",
    classes:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  },
  NOTES: {
    label: "Notes",
    tag: "NOTES",
    classes:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  },
  DPP: {
    label: "DPP",
    tag: "DPP",
    classes:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  PYQ: {
    label: "PYQ",
    tag: "PYQ",
    classes:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
};

const ACCESS_LABEL: Record<AccessLevel, string> = {
  PUBLIC: "Public",
  LOGIN_REQUIRED: "Logged-in",
  ENROLLED_ONLY: "Enrolled",
};

const controlClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:disabled:bg-slate-800";

function getStudentName(student: Student) {
  return student.user.name || student.user.email || student.user.mobile;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResourcesManagementPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [clearingRecipientsId, setClearingRecipientsId] = useState<
    string | null
  >(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ResourceType | "ALL">("ALL");
  const [courseFilter, setCourseFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resourceType, setResourceType] = useState<ResourceType>("VIDEO");
  const [accessLevel, setAccessLevel] = useState<AccessLevel>("ENROLLED_ONLY");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [googleDriveLoading, setGoogleDriveLoading] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [resourcesResponse, optionsResponse] = await Promise.all([
        fetch("/api/staff/resources?active=true", { cache: "no-store" }),
        fetch("/api/staff/resources/options", { cache: "no-store" }),
      ]);

      const resourceData = await resourcesResponse.json();
      const optionsData = await optionsResponse.json();

      if (!resourcesResponse.ok || !resourceData.success) {
        throw new Error(resourceData.message || "Unable to load resources.");
      }

      if (!optionsResponse.ok || !optionsData.success) {
        throw new Error(optionsData.message || "Unable to load options.");
      }

      setResources(resourceData.resources || []);
      setCourses(optionsData.courses || []);
      setSubjects(optionsData.subjects || []);
      setChapters(optionsData.chapters || []);
      setStudents(optionsData.students || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load resources."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!showForm) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        setShowForm(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showForm, saving]);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setResourceType("VIDEO");
    setAccessLevel("ENROLLED_ONLY");
    setSelectedCourseId("");
    setSelectedSubjectId("");
    setSelectedChapterId("");
    setSelectedStudentIds([]);
    setStudentSearch("");
    setSelectedFile(null);
    setFileInputKey((value) => value + 1);
  }

  function openCreate(presetType: ResourceType = "VIDEO") {
    resetForm();
    setResourceType(presetType);
    setError("");
    setShowForm(true);
  }

  function openEdit(resource: Resource) {
    setEditing(resource);
    setTitle(resource.title);
    setDescription(resource.description || "");
    setResourceType(resource.type);
    setAccessLevel(resource.accessLevel);
    setSelectedCourseId(resource.course.id);
    setSelectedSubjectId(resource.chapter.subject.id);
    setSelectedChapterId(resource.chapter.id);
    setSelectedStudentIds(
      resource.recipients.map((recipient) => recipient.student.id)
    );
    setSelectedFile(null);
    setStudentSearch("");
    setFileInputKey((value) => value + 1);
    setError("");
    setShowForm(true);
  }

  function openDuplicate(resource: Resource) {
    setEditing(null);
    setTitle(`${resource.title} (Copy)`);
    setDescription(resource.description || "");
    setResourceType(resource.type);
    setAccessLevel(resource.accessLevel);
    setSelectedCourseId(resource.course.id);
    setSelectedSubjectId(resource.chapter.subject.id);
    setSelectedChapterId(resource.chapter.id);
    setSelectedStudentIds(
      resource.recipients.map((recipient) => recipient.student.id)
    );
    setSelectedFile(null);
    setStudentSearch("");
    setFileInputKey((value) => value + 1);
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;
    setShowForm(false);
    resetForm();
  }

  async function chooseFromGoogleDrive() {
    setError("");
    setGoogleDriveLoading(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PICKER_API_KEY;
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      const appId = process.env.NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER;
      if (!apiKey || !clientId) {
        throw new Error(
          "Set NEXT_PUBLIC_GOOGLE_PICKER_API_KEY and NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google Drive selection."
        );
      }

      await Promise.all([
        loadExternalScript(
          "tej-google-api-script",
          "https://apis.google.com/js/api.js"
        ),
        loadExternalScript(
          "tej-google-identity-script",
          "https://accounts.google.com/gsi/client"
        ),
      ]);
      await loadPickerApi();

      const openPicker = (accessToken: string) => {
        const google = window.google;
        if (!google?.picker) {
          throw new Error("Google Picker is unavailable. Please try again.");
        }
        const mimeTypes = Array.from(ALLOWED_RESOURCE_MIME_TYPES).join(",");
        const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
          .setIncludeFolders(false)
          .setSelectFolderEnabled(false)
          .setMimeTypes(mimeTypes);

        const builder = new google.picker.PickerBuilder();
        builder.setDeveloperKey(apiKey);
        builder.setOAuthToken(accessToken);
        builder.setTitle("Choose a resource from Google Drive");
        builder.addView(view);
        builder.setSelectableMimeTypes(mimeTypes);
        builder.setCallback(async (data) => {
          if (data.action === google.picker!.Action.CANCEL) {
            setGoogleDriveLoading(false);
            return;
          }
          if (data.action !== google.picker!.Action.PICKED) return;
          const picked = data.docs?.[0];
          if (!picked?.id) {
            setError("Google Drive did not return a selected file.");
            setGoogleDriveLoading(false);
            return;
          }
          try {
            const headers = { Authorization: `Bearer ${accessToken}` };
            const metadataResponse = await fetch(
              `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(picked.id)}?fields=id,name,mimeType,size`,
              { headers }
            );
            if (!metadataResponse.ok) {
              throw new Error(
                "Unable to read the selected file from Google Drive."
              );
            }
            const metadata = await metadataResponse.json();
            const mimeType =
              metadata.mimeType ||
              picked.mimeType ||
              "application/octet-stream";
            if (!ALLOWED_RESOURCE_MIME_TYPES.has(mimeType)) {
              throw new Error(
                "Unsupported file type. Choose a PDF, video, Word document, or PowerPoint file."
              );
            }
            if (
              Number(metadata.size || picked.size || 0) >
              MAX_RESOURCE_FILE_SIZE
            ) {
              throw new Error(
                "File is too large. Maximum allowed size is 250 MB."
              );
            }
            const fileResponse = await fetch(
              `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(picked.id)}?alt=media`,
              { headers }
            );
            if (!fileResponse.ok) {
              throw new Error(
                "Unable to download the selected file from Google Drive."
              );
            }
            const blob = await fileResponse.blob();
            if (!blob.size) throw new Error("The selected file is empty.");
            if (blob.size > MAX_RESOURCE_FILE_SIZE) {
              throw new Error(
                "File is too large. Maximum allowed size is 250 MB."
              );
            }
            const pickedName = metadata.name || picked.name || "drive-resource";
            setSelectedFile(
              new File([blob], pickedName, {
                type: mimeType,
                lastModified: Date.now(),
              })
            );
            setTitle((current) =>
              current.trim() ? current : pickedName.replace(/\.[^.]+$/, "")
            );
            setFileInputKey((value) => value + 1);
          } catch (selectionError) {
            setError(
              selectionError instanceof Error
                ? selectionError.message
                : "Unable to use the selected Google Drive file."
            );
          } finally {
            setGoogleDriveLoading(false);
          }
        });
        if (appId) builder.setAppId(appId);
        builder.build().setVisible(true);
      };

      const tokenClient = window.google?.accounts?.oauth2?.initTokenClient({
        client_id: clientId,
        scope: GOOGLE_DRIVE_READONLY_SCOPE,
        callback: (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            setError(
              "Google Drive authorization was not completed. Please try again."
            );
            setGoogleDriveLoading(false);
            return;
          }
          try {
            openPicker(tokenResponse.access_token);
          } catch (pickerError) {
            setError(
              pickerError instanceof Error
                ? pickerError.message
                : "Unable to open Google Drive Picker."
            );
            setGoogleDriveLoading(false);
          }
        },
        error_callback: () => {
          setError(
            "Google sign-in was closed or blocked. Allow pop-ups and try again."
          );
          setGoogleDriveLoading(false);
        },
      });
      if (!tokenClient) {
        throw new Error("Google sign-in could not be initialized.");
      }
      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (pickerError) {
      setError(
        pickerError instanceof Error
          ? pickerError.message
          : "Unable to open Google Drive Picker."
      );
      setGoogleDriveLoading(false);
    }
  }

  const filteredSubjects = useMemo(
    () => subjects.filter((subject) => subject.courseId === selectedCourseId),
    [subjects, selectedCourseId]
  );

  const filteredChapters = useMemo(
    () =>
      chapters.filter((chapter) => chapter.subjectId === selectedSubjectId),
    [chapters, selectedSubjectId]
  );

  const filteredStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase();
    if (!query) return students;

    return students.filter((student) =>
      [
        student.user.name,
        student.user.email,
        student.user.mobile,
        student.studentCode,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [students, studentSearch]);

  const filteredResources = useMemo(() => {
    const query = search.trim().toLowerCase();

    return resources.filter((resource) => {
      if (typeFilter !== "ALL" && resource.type !== typeFilter) return false;
      if (courseFilter && resource.course.id !== courseFilter) return false;
      if (!query) return true;

      return [
        resource.title,
        resource.course.name,
        resource.chapter.title,
        resource.chapter.subject.name,
        ...resource.recipients.map((r) => r.student.user.name),
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [resources, search, typeFilter, courseFilter]);

  const stats = useMemo(() => {
    let targeted = 0;
    let notesAndSheets = 0;

    for (const resource of resources) {
      if (resource.recipients.length > 0) targeted += 1;
      if (resource.type !== "VIDEO") notesAndSheets += 1;
    }

    return {
      total: resources.length,
      videos: resources.length - notesAndSheets,
      notesAndSheets,
      targeted,
    };
  }, [resources]);

  const hasFilters =
    Boolean(search.trim()) || typeFilter !== "ALL" || Boolean(courseFilter);

  function toggleStudent(studentId: string) {
    setSelectedStudentIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId]
    );
  }

  function selectAllFilteredStudents() {
    const ids = filteredStudents.map((student) => student.id);
    setSelectedStudentIds((current) => [...new Set([...current, ...ids])]);
  }

  function clearStudents() {
    setSelectedStudentIds([]);
  }

  function copyAssignmentSummary(resource: Resource) {
    const target =
      resource.recipients.length > 0
        ? `${resource.recipients.length} assigned student(s)`
        : `${ACCESS_LABEL[resource.accessLevel]} (${resource.course.name})`;

    const text = [
      `TEJ Institute — ${TYPE_CONFIG[resource.type].label}`,
      `${resource.title}`,
      `${resource.course.name} · ${resource.chapter.subject.name} · Ch ${resource.chapter.number} (${resource.chapter.title})`,
      `Access: ${target}`,
    ].join("\n");

    navigator.clipboard
      .writeText(text)
      .then(() => setNotice("Resource details copied."))
      .catch(() => setError("Unable to copy resource details."));
  }

  async function resetToCourseAccess(resource: Resource) {
    if (
      !window.confirm(
        `Remove individual student limits on "${resource.title}" so ${resource.course.name} access applies?`
      )
    ) {
      return;
    }

    setClearingRecipientsId(resource.id);
    setError("");
    setNotice("");

    try {
      const formData = new FormData();
      formData.append("title", resource.title);
      formData.append("description", resource.description || "");
      formData.append("type", resource.type);
      formData.append("accessLevel", resource.accessLevel);
      formData.append("courseId", resource.course.id);
      formData.append("chapterId", resource.chapter.id);

      const response = await fetch(`/api/staff/resources/${resource.id}`, {
        method: "PATCH",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update access.");
      }

      setNotice(`"${resource.title}" now uses course access.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update access.");
    } finally {
      setClearingRecipientsId(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (!title.trim()) throw new Error("Enter a resource title.");
      if (!selectedCourseId) throw new Error("Select a course.");
      if (!selectedSubjectId) throw new Error("Select a subject.");
      if (!selectedChapterId) throw new Error("Select a chapter.");
      if (!editing && !selectedFile) {
        throw new Error("Select the resource file.");
      }

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("type", resourceType);
      formData.append("accessLevel", accessLevel);
      formData.append("courseId", selectedCourseId);
      formData.append("chapterId", selectedChapterId);

      for (const studentId of selectedStudentIds) {
        formData.append("studentIds", studentId);
      }

      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      const endpoint = editing
        ? `/api/staff/resources/${editing.id}`
        : "/api/staff/resources";

      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save resource.");
      }

      setNotice(
        editing
          ? "Resource updated successfully."
          : "Resource uploaded successfully."
      );
      await loadData();
      closeForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save resource."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteResource(resource: Resource) {
    if (!window.confirm(`Delete "${resource.title}"?`)) return;

    setDeletingId(resource.id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/staff/resources/${resource.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete resource.");
      }

      setNotice(`Deleted "${resource.title}".`);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete resource."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
            Study Material
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Resources
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload videos, notes, DPPs, and PYQs from device or Google Drive.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openCreate("DPP")}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            + Quick DPP
          </button>

          <button
            type="button"
            onClick={() => openCreate("NOTES")}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            + Quick Notes
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={() => openCreate("VIDEO")}
            className="h-10 flex-1 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 sm:flex-initial"
          >
            + Add Resource
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Resources" value={stats.total} />
        <MetricCard label="Videos" value={stats.videos} tone="blue" />
        <MetricCard
          label="Notes / DPP / PYQ"
          value={stats.notesAndSheets}
          tone="emerald"
        />
        <MetricCard
          label="Student-Targeted"
          value={stats.targeted}
          tone="amber"
        />
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs font-bold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-bold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter bar */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 lg:max-w-md">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, course, chapter, or student..."
              aria-label="Search resources"
              className={controlClass}
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter by resource type"
              className="inline-flex overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70"
            >
              {(["ALL", "VIDEO", "NOTES", "DPP", "PYQ"] as const).map(
                (item) => {
                  const active = typeFilter === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTypeFilter(item)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                      }`}
                    >
                      {item === "ALL" ? "All" : TYPE_CONFIG[item].label}
                    </button>
                  );
                }
              )}
            </div>

            <select
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
              aria-label="Filter by course"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 sm:w-48 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("ALL");
                  setCourseFilter("");
                }}
                className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing {filteredResources.length} of {resources.length} resources
        </p>
      </section>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="animate-pulse space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-1/2 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {hasFilters
              ? "No resources match these filters"
              : "No resources uploaded yet"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hasFilters
              ? "Clear search or filter options to view all items."
              : "Add your first video, notes PDF, DPP, or PYQ."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredResources.map((resource) => {
            const config = TYPE_CONFIG[resource.type];

            return (
              <article
                key={resource.id}
                className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-black tracking-wider ${config.classes}`}
                    >
                      {config.tag}
                    </span>

                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {ACCESS_LABEL[resource.accessLevel]}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyAssignmentSummary(resource)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    Copy info
                  </button>
                </div>

                <h3 className="mt-3.5 text-base font-black text-slate-900 dark:text-white">
                  {resource.title}
                </h3>

                <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {resource.course.name} · {resource.chapter.subject.name}
                </p>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Chapter {resource.chapter.number}: {resource.chapter.title}
                </p>

                {resource.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {resource.description}
                  </p>
                )}

                <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Visibility
                    </p>

                    {resource.recipients.length > 0 && (
                      <button
                        type="button"
                        disabled={clearingRecipientsId === resource.id}
                        onClick={() => resetToCourseAccess(resource)}
                        className="text-[11px] font-bold text-blue-600 hover:underline disabled:opacity-50 dark:text-blue-400"
                      >
                        {clearingRecipientsId === resource.id
                          ? "Updating..."
                          : "Open to course"}
                      </button>
                    )}
                  </div>

                  <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                    {resource.recipients.length === 0
                      ? `All ${ACCESS_LABEL[resource.accessLevel].toLowerCase()} students`
                      : `${resource.recipients.length} selected student${resource.recipients.length === 1 ? "" : "s"}`}
                  </p>

                  {resource.recipients.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {resource.recipients.slice(0, 3).map((assignment) => (
                        <span
                          key={assignment.id}
                          className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        >
                          {assignment.student.user.name ||
                            assignment.student.user.email ||
                            assignment.student.user.mobile}
                        </span>
                      ))}
                      {resource.recipients.length > 3 && (
                        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                          +{resource.recipients.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(resource)}
                    className="flex-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    Edit / Assign
                  </button>

                  <button
                    type="button"
                    onClick={() => openDuplicate(resource)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Duplicate
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteResource(resource)}
                    disabled={deletingId === resource.id}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {deletingId === resource.id ? "..." : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / edit modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit Resource" : "Add Resource"}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 cursor-default"
            onClick={closeForm}
          />

          <div className="relative z-10 flex h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-2xl dark:bg-slate-900">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {editing ? "Edit Resource" : "Add Resource"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Attach a file and optionally restrict it to specific students.
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={closeForm}
                aria-label="Close resource form"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ×
              </button>
            </div>

            <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Title *
                  </label>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className={controlClass}
                    placeholder="Physics Chapter 1 Notes"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    rows={2}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    placeholder="Topics covered or homework instructions"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Type
                    </label>
                    <select
                      value={resourceType}
                      onChange={(event) =>
                        setResourceType(event.target.value as ResourceType)
                      }
                      className={controlClass}
                    >
                      <option value="VIDEO">Video</option>
                      <option value="NOTES">Notes</option>
                      <option value="DPP">DPP</option>
                      <option value="PYQ">PYQ</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Access
                    </label>
                    <select
                      value={accessLevel}
                      onChange={(event) =>
                        setAccessLevel(event.target.value as AccessLevel)
                      }
                      className={controlClass}
                    >
                      <option value="PUBLIC">Public</option>
                      <option value="LOGIN_REQUIRED">Logged-in students</option>
                      <option value="ENROLLED_ONLY">Enrolled students</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Course *
                    </label>
                    <select
                      value={selectedCourseId}
                      onChange={(event) => {
                        setSelectedCourseId(event.target.value);
                        setSelectedSubjectId("");
                        setSelectedChapterId("");
                      }}
                      className={controlClass}
                    >
                      <option value="">Select course</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Subject *
                    </label>
                    <select
                      value={selectedSubjectId}
                      onChange={(event) => {
                        setSelectedSubjectId(event.target.value);
                        setSelectedChapterId("");
                      }}
                      disabled={!selectedCourseId}
                      className={controlClass}
                    >
                      <option value="">Select subject</option>
                      {filteredSubjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Chapter *
                    </label>
                    <select
                      value={selectedChapterId}
                      onChange={(event) =>
                        setSelectedChapterId(event.target.value)
                      }
                      disabled={!selectedSubjectId}
                      className={controlClass}
                    >
                      <option value="">Select chapter</option>
                      {filteredChapters.map((chapter) => (
                        <option key={chapter.id} value={chapter.id}>
                          Ch {chapter.number} — {chapter.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* File source */}
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Resource File {editing ? "(optional)" : "*"}
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">
                      <span>Choose from Device</span>
                      <input
                        key={fileInputKey}
                        type="file"
                        accept=".pdf,.mp4,.webm,.mov,.doc,.docx,.ppt,.pptx,application/pdf,video/mp4,video/webm,video/quicktime,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          setSelectedFile(file);
                          if (file) {
                            setTitle((current) =>
                              current.trim()
                                ? current
                                : file.name.replace(/\.[^.]+$/, "")
                            );
                          }
                        }}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={chooseFromGoogleDrive}
                      disabled={googleDriveLoading || saving}
                      className="h-11 rounded-xl border border-blue-200 bg-blue-50 px-4 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300"
                    >
                      {googleDriveLoading
                        ? "Opening Google Drive..."
                        : "Choose from Google Drive"}
                    </button>
                  </div>

                  {selectedFile && (
                    <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800/60">
                      <p className="min-w-0 truncate text-slate-700 dark:text-slate-200">
                        <strong className="font-bold">
                          {selectedFile.name}
                        </strong>{" "}
                        <span className="text-slate-400">
                          ({formatFileSize(selectedFile.size)})
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setFileInputKey((value) => value + 1);
                        }}
                        className="shrink-0 font-bold text-rose-600 hover:underline dark:text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  {editing && !selectedFile && (
                    <p className="mt-1.5 text-xs text-slate-400">
                      Leave empty to keep the current file.
                    </p>
                  )}
                </div>

                {/* Student targeting */}
                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-black text-blue-950 dark:text-blue-100">
                        Assign to specific students
                      </p>
                      <p className="mt-0.5 text-xs text-blue-700 dark:text-blue-300">
                        Leave empty for course access, or pick individual
                        students.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={selectAllFilteredStudents}
                        className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50 dark:bg-slate-900 dark:text-blue-300"
                      >
                        Select visible
                      </button>
                      <button
                        type="button"
                        onClick={clearStudents}
                        className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:bg-slate-900 dark:text-rose-300"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <input
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                    placeholder="Search student by name, email, mobile, or ID..."
                    className={`${controlClass} mt-3`}
                  />

                  <div className="mt-3 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
                    {filteredStudents.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500">
                        No students found.
                      </p>
                    ) : (
                      filteredStudents.map((student) => {
                        const checked = selectedStudentIds.includes(student.id);
                        return (
                          <label
                            key={student.id}
                            className="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStudent(student.id)}
                              className="h-4 w-4 rounded"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                {getStudentName(student)}
                              </p>
                              <p className="truncate text-[11px] text-slate-400">
                                {student.studentCode || "No ID"} ·{" "}
                                {student.user.mobile}
                              </p>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>

                  <p className="mt-2.5 text-xs font-bold text-blue-800 dark:text-blue-300">
                    {selectedStudentIds.length} student
                    {selectedStudentIds.length === 1 ? "" : "s"} selected
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="h-10 rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Upload Resource"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "blue" | "emerald" | "amber";
}) {
  const color = {
    slate: "text-slate-900 dark:text-white",
    blue: "text-blue-700 dark:text-blue-400",
    emerald: "text-emerald-700 dark:text-emerald-400",
    amber: "text-amber-700 dark:text-amber-400",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-1.5 text-2xl font-black tabular-nums ${color}`}>
        {value}
      </p>
    </div>
  );
}