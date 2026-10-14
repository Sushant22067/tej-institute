"use client";

import {

  FormEvent,

  useEffect,

  useMemo,

  useState,

} from "react";

declare global {
  interface Window { gapi?: any; google?: any; }
}

const GOOGLE_DRIVE_READONLY_SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const MAX_RESOURCE_FILE_SIZE = 250 * 1024 * 1024;
const ALLOWED_RESOURCE_MIME_TYPES = new Set([
  "application/pdf", "video/mp4", "video/webm", "video/quicktime",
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
      existing.addEventListener("error", () => reject(new Error("Unable to load Google Drive Picker scripts.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = id; script.src = src; script.async = true; script.defer = true;
    script.onload = () => { script.dataset.loaded = "true"; resolve(); };
    script.onerror = () => { script.remove(); reject(new Error("Unable to load Google Drive Picker. Check your Google API configuration.")); };
    document.head.appendChild(script);
  });
}

function loadPickerApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.gapi) return reject(new Error("Google API library did not load."));
    window.gapi.load("picker", {
      callback: () => resolve(),
      onerror: () => reject(new Error("Unable to initialize Google Picker.")),
      timeout: 10000,
      ontimeout: () => reject(new Error("Google Picker initialization timed out.")),
    });
  });
}

type ResourceType =

  | "VIDEO"

  | "NOTES"

  | "DPP"

  | "PYQ";

type AccessLevel =

  | "PUBLIC"

  | "LOGIN_REQUIRED"

  | "ENROLLED_ONLY";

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

const TYPE_CONFIG = {

  VIDEO: {

    label: "VIDEO",

    icon: "▶",

    classes:

      "bg-blue-50 text-blue-700",

  },

  NOTES: {

    label: "NOTES",

    icon: "PDF",

    classes:

      "bg-rose-50 text-rose-700",

  },

  DPP: {

    label: "DPP",

    icon: "DPP",

    classes:

      "bg-amber-50 text-amber-700",

  },

  PYQ: {

    label: "PYQ",

    icon: "PYQ",

    classes:

      "bg-emerald-50 text-emerald-700",

  },

};

function getStudentName(

  student: Student

) {

  return (

    student.user.name ||

    student.user.email ||

    student.user.mobile

  );

}

export default function ResourcesManagementPage() {

  const [

    resources,

    setResources,

  ] = useState<Resource[]>([]);

  const [

    courses,

    setCourses,

  ] = useState<Course[]>([]);

  const [

    subjects,

    setSubjects,

  ] = useState<Subject[]>([]);

  const [

    chapters,

    setChapters,

  ] = useState<Chapter[]>([]);

  const [

    students,

    setStudents,

  ] = useState<Student[]>([]);

  const [

    loading,

    setLoading,

  ] = useState(true);

  const [

    saving,

    setSaving,

  ] = useState(false);

  const [

    error,

    setError,

  ] = useState("");

  const [

    search,

    setSearch,

  ] = useState("");

  const [

    showForm,

    setShowForm,

  ] = useState(false);

  const [

    editing,

    setEditing,

  ] = useState<Resource | null>(null);

  const [

    title,

    setTitle,

  ] = useState("");

  const [

    description,

    setDescription,

  ] = useState("");

  const [

    resourceType,

    setResourceType,

  ] =

    useState<ResourceType>(

      "VIDEO"

    );

  const [

    accessLevel,

    setAccessLevel,

  ] =

    useState<AccessLevel>(

      "ENROLLED_ONLY"

    );

  const [

    selectedCourseId,

    setSelectedCourseId,

  ] = useState("");

  const [

    selectedSubjectId,

    setSelectedSubjectId,

  ] = useState("");

  const [

    selectedChapterId,

    setSelectedChapterId,

  ] = useState("");

  const [

    selectedStudentIds,

    setSelectedStudentIds,

  ] = useState<string[]>([]);

  const [

    studentSearch,

    setStudentSearch,

  ] = useState("");

  const [

    selectedFile,

    setSelectedFile,

  ] = useState<File | null>(null);

  const [googleDriveLoading, setGoogleDriveLoading] = useState(false);

  const [

    fileInputKey,

    setFileInputKey,

  ] = useState(0);

  async function chooseFromGoogleDrive() {
    setError("");
    setGoogleDriveLoading(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PICKER_API_KEY;
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      const appId = process.env.NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER;
      if (!apiKey || !clientId) {
        throw new Error("Set NEXT_PUBLIC_GOOGLE_PICKER_API_KEY and NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google Drive selection.");
      }

      await Promise.all([
        loadExternalScript("tej-google-api-script", "https://apis.google.com/js/api.js"),
        loadExternalScript("tej-google-identity-script", "https://accounts.google.com/gsi/client"),
      ]);
      await loadPickerApi();

      const openPicker = (accessToken: string) => {
        const google = window.google;
        if (!google?.picker) throw new Error("Google Picker is unavailable. Please try again.");
        const mimeTypes = Array.from(ALLOWED_RESOURCE_MIME_TYPES).join(",");
        const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
          .setIncludeFolders(false)
          .setSelectFolderEnabled(false)
          .setMimeTypes(mimeTypes);

        let builder = new google.picker.PickerBuilder()
          .setDeveloperKey(apiKey)
          .setOAuthToken(accessToken)
          .setTitle("Choose a resource from Google Drive")
          .addView(view)
          .setSelectableMimeTypes(mimeTypes)
          .setCallback(async (data: any) => {
            if (data.action === google.picker.Action.CANCEL) {
              setGoogleDriveLoading(false);
              return;
            }
            if (data.action !== google.picker.Action.PICKED) return;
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
              if (!metadataResponse.ok) throw new Error("Unable to read the selected file from Google Drive.");
              const metadata = await metadataResponse.json();
              const mimeType = metadata.mimeType || picked.mimeType || "application/octet-stream";
              if (!ALLOWED_RESOURCE_MIME_TYPES.has(mimeType)) {
                throw new Error("Unsupported file type. Choose a PDF, video, Word document, or PowerPoint file.");
              }
              if (Number(metadata.size || picked.size || 0) > MAX_RESOURCE_FILE_SIZE) {
                throw new Error("File is too large. Maximum allowed size is 250 MB.");
              }
              const fileResponse = await fetch(
                `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(picked.id)}?alt=media`,
                { headers }
              );
              if (!fileResponse.ok) throw new Error("Unable to download the selected file from Google Drive.");
              const blob = await fileResponse.blob();
              if (!blob.size) throw new Error("The selected file is empty.");
              if (blob.size > MAX_RESOURCE_FILE_SIZE) throw new Error("File is too large. Maximum allowed size is 250 MB.");
              setSelectedFile(new File([blob], metadata.name || picked.name || "drive-resource", {
                type: mimeType,
                lastModified: Date.now(),
              }));
              setFileInputKey((value) => value + 1);
            } catch (selectionError) {
              setError(selectionError instanceof Error ? selectionError.message : "Unable to use the selected Google Drive file.");
            } finally {
              setGoogleDriveLoading(false);
            }
          });
        if (appId) builder = builder.setAppId(appId);
        builder.build().setVisible(true);
      };

      const tokenClient = window.google?.accounts?.oauth2?.initTokenClient({
        client_id: clientId,
        scope: GOOGLE_DRIVE_READONLY_SCOPE,
        callback: (tokenResponse: any) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            setError("Google Drive authorization was not completed. Please try again.");
            setGoogleDriveLoading(false);
            return;
          }
          try { openPicker(tokenResponse.access_token); }
          catch (pickerError) {
            setError(pickerError instanceof Error ? pickerError.message : "Unable to open Google Drive Picker.");
            setGoogleDriveLoading(false);
          }
        },
        error_callback: () => {
          setError("Google sign-in was closed or blocked. Allow pop-ups and try again.");
          setGoogleDriveLoading(false);
        },
      });
      if (!tokenClient) throw new Error("Google sign-in could not be initialized.");
      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (pickerError) {
      setError(pickerError instanceof Error ? pickerError.message : "Unable to open Google Drive Picker.");
      setGoogleDriveLoading(false);
    }
  }

  async function loadData() {

    setLoading(true);

    setError("");

    try {

      const [

        resourcesResponse,

        optionsResponse,

      ] = await Promise.all([

        fetch(

          "/api/staff/resources?active=true",

          {

            cache: "no-store",

          }

        ),

        fetch(

          "/api/staff/resources/options",

          {

            cache: "no-store",

          }

        ),

      ]);

      const resourceData =

        await resourcesResponse.json();

      const optionsData =

        await optionsResponse.json();

      if (

        !resourcesResponse.ok ||

        !resourceData.success

      ) {

        throw new Error(

          resourceData.message ||

            "Unable to load resources."

        );

      }

      if (

        !optionsResponse.ok ||

        !optionsData.success

      ) {

        throw new Error(

          optionsData.message ||

            "Unable to load options."

        );

      }

      setResources(

        resourceData.resources

      );

      setCourses(

        optionsData.courses

      );

      setSubjects(

        optionsData.subjects

      );

      setChapters(

        optionsData.chapters

      );

      setStudents(

        optionsData.students

      );

    } catch (error) {

      setError(

        error instanceof Error

          ? error.message

          : "Unable to load resources."

      );

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {

    loadData();

  }, []);

  function resetForm() {

    setEditing(null);

    setTitle("");

    setDescription("");

    setResourceType("VIDEO");

    setAccessLevel(

      "ENROLLED_ONLY"

    );

    setSelectedCourseId("");

    setSelectedSubjectId("");

    setSelectedChapterId("");

    setSelectedStudentIds([]);

    setStudentSearch("");

    setSelectedFile(null);

    setFileInputKey(

      (value) => value + 1

    );

  }

  function openCreate() {

    resetForm();

    setShowForm(true);

  }

  function openEdit(

    resource: Resource

  ) {

    setEditing(resource);

    setTitle(resource.title);

    setDescription(

      resource.description || ""

    );

    setResourceType(

      resource.type

    );

    setAccessLevel(

      resource.accessLevel

    );

    setSelectedCourseId(

      resource.course.id

    );

    setSelectedSubjectId(

      resource.chapter.subject.id

    );

    setSelectedChapterId(

      resource.chapter.id

    );

    setSelectedStudentIds(

      resource.recipients.map(

        (recipient) =>

          recipient.student.id

      )

    );

    setSelectedFile(null);

    setStudentSearch("");

    setFileInputKey(

      (value) => value + 1

    );

    setShowForm(true);

  }

  function closeForm() {

    if (saving) {

      return;

    }

    setShowForm(false);

    resetForm();

  }

  const filteredSubjects =

    subjects.filter(

      (subject) =>

        subject.courseId ===

        selectedCourseId

    );

  const filteredChapters =

    chapters.filter(

      (chapter) =>

        chapter.subjectId ===

        selectedSubjectId

    );

  const filteredStudents =

    students.filter((student) => {

      const query =

        studentSearch

          .trim()

          .toLowerCase();

      if (!query) {

        return true;

      }

      return [

        student.user.name,

        student.user.email,

        student.user.mobile,

        student.studentCode,

      ]

        .filter(Boolean)

        .some((value) =>

          String(value)

            .toLowerCase()

            .includes(query)

        );

    });

  const filteredResources =

    useMemo(() => {

      const query =

        search

          .trim()

          .toLowerCase();

      return resources.filter(

        (resource) =>

          !query ||

          resource.title

            .toLowerCase()

            .includes(query) ||

          resource.course.name

            .toLowerCase()

            .includes(query) ||

          resource.chapter.title

            .toLowerCase()

            .includes(query) ||

          resource.chapter.subject.name

            .toLowerCase()

            .includes(query)

      );

    }, [

      resources,

      search,

    ]);

  function toggleStudent(

    studentId: string

  ) {

    setSelectedStudentIds(

      (current) =>

        current.includes(studentId)

          ? current.filter(

              (id) =>

                id !== studentId

            )

          : [

              ...current,

              studentId,

            ]

    );

  }

  function selectAllFilteredStudents() {

    const ids =

      filteredStudents.map(

        (student) =>

          student.id

      );

    setSelectedStudentIds(

      (current) => [

        ...new Set([

          ...current,

          ...ids,

        ]),

      ]

    );

  }

  function clearStudents() {

    setSelectedStudentIds([]);

  }

  async function submit(

    event: FormEvent<HTMLFormElement>

  ) {

    event.preventDefault();

    setSaving(true);

    setError("");

    try {

      if (!title.trim()) {

        throw new Error(

          "Enter a resource title."

        );

      }

      if (!selectedCourseId) {

        throw new Error(

          "Select a course."

        );

      }

      if (!selectedSubjectId) {

        throw new Error(

          "Select a subject."

        );

      }

      if (!selectedChapterId) {

        throw new Error(

          "Select a chapter."

        );

      }

      if (

        !editing &&

        !selectedFile

      ) {

        throw new Error(

          "Select the resource file."

        );

      }

      const formData =

        new FormData();

      formData.append(

        "title",

        title.trim()

      );

      formData.append(

        "description",

        description.trim()

      );

      formData.append(

        "type",

        resourceType

      );

      formData.append(

        "accessLevel",

        accessLevel

      );

      formData.append(

        "courseId",

        selectedCourseId

      );

      formData.append(

        "chapterId",

        selectedChapterId

      );

      selectedStudentIds.forEach(

        (studentId) => {

          formData.append(

            "studentIds",

            studentId

          );

        }

      );

      if (selectedFile) {

        formData.append(

          "file",

          selectedFile

        );

      }

      const endpoint = editing

        ? `/api/staff/resources/${editing.id}`

        : "/api/staff/resources";

      const response =

        await fetch(endpoint, {

          method: editing

            ? "PATCH"

            : "POST",

          body: formData,

        });

      const data =

        await response.json();

      if (

        !response.ok ||

        !data.success

      ) {

        throw new Error(

          data.message ||

            "Unable to save resource."

        );

      }

      await loadData();

      closeForm();

    } catch (error) {

      setError(

        error instanceof Error

          ? error.message

          : "Unable to save resource."

      );

    } finally {

      setSaving(false);

    }

  }

  async function deleteResource(

    resourceId: string

  ) {

    if (

      !window.confirm(

        "Delete this resource?"

      )

    ) {

      return;

    }

    try {

      const response =

        await fetch(

          `/api/staff/resources/${resourceId}`,

          {

            method: "DELETE",

          }

        );

      const data =

        await response.json();

      if (

        !response.ok ||

        !data.success

      ) {

        throw new Error(

          data.message ||

            "Unable to delete resource."

        );

      }

      await loadData();

    } catch (error) {

      setError(

        error instanceof Error

          ? error.message

          : "Unable to delete resource."

      );

    }

  }

  return (

    <div className="space-y-6">

      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">

        <div>

          <p className="text-sm font-bold text-[#075b9f]">

            Staff

          </p>

          <h1 className="mt-1 text-3xl font-black">

            Resources

          </h1>

          <p className="mt-2 text-sm text-slate-500">

            Upload learning resources and

            assign them to specific students.

          </p>

        </div>

        <button

          type="button"

          onClick={openCreate}

          className="rounded-xl bg-[#075b9f] px-5 py-3 text-sm font-black text-white"

        >

          + Add Resource

        </button>

      </section>

      {error && (

        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">

          {error}

        </div>

      )}

      <section className="rounded-2xl border bg-white p-4 shadow-sm">

        <input

          value={search}

          onChange={(event) =>

            setSearch(

              event.target.value

            )

          }

          placeholder="Search resources..."

          className="w-full rounded-xl border px-4 py-3 outline-none focus:border-[#075b9f]"

        />

      </section>

      {loading ? (

        <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">

          Loading resources...

        </div>

      ) : filteredResources.length ===

        0 ? (

        <div className="rounded-2xl border bg-white p-10 text-center">

          <p className="font-bold">

            No resources found.

          </p>

        </div>

      ) : (

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

          {filteredResources.map(

            (resource) => {

              const config =

                TYPE_CONFIG[

                  resource.type

                ];

              return (

                <div

                  key={resource.id}

                  className="rounded-2xl border bg-white p-5 shadow-sm"

                >

                  <div className="flex items-start justify-between gap-3">

                    <span

                      className={`rounded-lg px-2.5 py-1 text-xs font-black ${config.classes}`}

                    >

                      {config.icon}{" "}

                      {config.label}

                    </span>

                    <button

                      type="button"

                      onClick={() =>

                        deleteResource(

                          resource.id

                        )

                      }

                      className="text-xs font-bold text-red-500"

                    >

                      Delete

                    </button>

                  </div>

                  <h2 className="mt-4 text-lg font-black">

                    {resource.title}

                  </h2>

                  <p className="mt-1 text-xs text-slate-500">

                    {resource.course.name}

                  </p>

                  <p className="mt-1 text-xs text-slate-400">

                    {resource.chapter.subject.name}

                    {" • "}

                    Chapter{" "}

                    {resource.chapter.number}

                  </p>

                  <div className="mt-5 rounded-xl bg-slate-50 p-3">

                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">

                      Assigned students

                    </p>

                    {resource

                      .recipients

                      .length === 0 ? (

                      <p className="mt-1 text-sm font-bold text-slate-600">

                        Course access

                      </p>

                    ) : (

                      <p className="mt-1 text-sm font-bold text-[#075b9f]">

                        {

                          resource

                            .recipients

                            .length

                        }{" "}

                        student

                        {resource

                          .recipients

                          .length !==

                        1

                          ? "s"

                          : ""}

                      </p>

                    )}

                  </div>

                  {resource

                    .recipients

                    .length > 0 && (

                    <div className="mt-3 flex flex-wrap gap-1">

                      {resource.recipients

                        .slice(0, 3)

                        .map(

                          (

                            assignment

                          ) => (

                            <span

                              key={

                                assignment.id

                              }

                              className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700"

                            >

                              {assignment

                                .student

                                .user

                                .name ||

                                assignment

                                  .student

                                  .user

                                  .email ||

                                assignment

                                  .student

                                  .user

                                  .mobile}

                            </span>

                          )

                        )}

                    </div>

                  )}

                  <button

                    type="button"

                    onClick={() =>

                      openEdit(

                        resource

                      )

                    }

                    className="mt-5 w-full rounded-xl border px-4 py-3 text-sm font-black hover:bg-slate-50"

                  >

                    Edit / Assign Students

                  </button>

                </div>

              );

            }

          )}

        </div>

      )}

      {showForm && (

        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">

          <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-xl md:p-8">

            <div className="flex items-start justify-between gap-4">

              <div>

                <h2 className="text-2xl font-black">

                  {editing

                    ? "Edit Resource"

                    : "Add Resource"}

                </h2>

                <p className="mt-1 text-sm text-slate-500">

                  Assign this resource to

                  one or more students.

                </p>

              </div>

              <button

                type="button"

                onClick={closeForm}

                className="text-2xl text-slate-400"

              >

                ×

              </button>

            </div>

            <form

              onSubmit={submit}

              className="mt-6 space-y-5"

            >

              <div>

                <label className="text-sm font-black">

                  Title

                </label>

                <input

                  value={title}

                  onChange={(event) =>

                    setTitle(

                      event.target.value

                    )

                  }

                  className="mt-2 w-full rounded-xl border px-4 py-3"

                  placeholder="Physics Chapter 1 Notes"

                />

              </div>

              <div>

                <label className="text-sm font-black">

                  Description

                </label>

                <textarea

                  value={description}

                  onChange={(event) =>

                    setDescription(

                      event.target.value

                    )

                  }

                  rows={3}

                  className="mt-2 w-full rounded-xl border px-4 py-3"

                  placeholder="Optional description"

                />

              </div>

              <div className="grid gap-4 md:grid-cols-2">

                <div>

                  <label className="text-sm font-black">

                    Type

                  </label>

                  <select

                    value={resourceType}

                    onChange={(event) =>

                      setResourceType(

                        event.target

                          .value as ResourceType

                      )

                    }

                    className="mt-2 w-full rounded-xl border px-4 py-3"

                  >

                    <option value="VIDEO">

                      Video

                    </option>

                    <option value="NOTES">

                      Notes

                    </option>

                    <option value="DPP">

                      DPP

                    </option>

                    <option value="PYQ">

                      PYQ

                    </option>

                  </select>

                </div>

                <div>

                  <label className="text-sm font-black">

                    Access

                  </label>

                  <select

                    value={accessLevel}

                    onChange={(event) =>

                      setAccessLevel(

                        event.target

                          .value as AccessLevel

                      )

                    }

                    className="mt-2 w-full rounded-xl border px-4 py-3"

                  >

                    <option value="PUBLIC">

                      Public

                    </option>

                    <option value="LOGIN_REQUIRED">

                      Logged-in students

                    </option>

                    <option value="ENROLLED_ONLY">

                      Enrolled students

                    </option>

                  </select>

                </div>

              </div>

              <div className="grid gap-4 md:grid-cols-3">

                <div>

                  <label className="text-sm font-black">

                    Course

                  </label>

                  <select

                    value={

                      selectedCourseId

                    }

                    onChange={(event) => {

                      setSelectedCourseId(

                        event.target

                          .value

                      );

                      setSelectedSubjectId(

                        ""

                      );

                      setSelectedChapterId(

                        ""

                      );

                    }}

                    className="mt-2 w-full rounded-xl border px-4 py-3"

                  >

                    <option value="">

                      Select course

                    </option>

                    {courses.map(

                      (course) => (

                        <option

                          key={

                            course.id

                          }

                          value={

                            course.id

                          }

                        >

                          {course.name}

                        </option>

                      )

                    )}

                  </select>

                </div>

                <div>

                  <label className="text-sm font-black">

                    Subject

                  </label>

                  <select

                    value={

                      selectedSubjectId

                    }

                    onChange={(event) => {

                      setSelectedSubjectId(

                        event.target

                          .value

                      );

                      setSelectedChapterId(

                        ""

                      );

                    }}

                    disabled={

                      !selectedCourseId

                    }

                    className="mt-2 w-full rounded-xl border px-4 py-3 disabled:bg-slate-100"

                  >

                    <option value="">

                      Select subject

                    </option>

                    {filteredSubjects.map(

                      (subject) => (

                        <option

                          key={

                            subject.id

                          }

                          value={

                            subject.id

                          }

                        >

                          {subject.name}

                        </option>

                      )

                    )}

                  </select>

                </div>

                <div>

                  <label className="text-sm font-black">

                    Chapter

                  </label>

                  <select

                    value={

                      selectedChapterId

                    }

                    onChange={(event) =>

                      setSelectedChapterId(

                        event.target

                          .value

                      )

                    }

                    disabled={

                      !selectedSubjectId

                    }

                    className="mt-2 w-full rounded-xl border px-4 py-3 disabled:bg-slate-100"

                  >

                    <option value="">

                      Select chapter

                    </option>

                    {filteredChapters.map(

                      (chapter) => (

                        <option

                          key={

                            chapter.id

                          }

                          value={

                            chapter.id

                          }

                        >

                          Chapter{" "}

                          {

                            chapter.number

                          }{" "}

                          —{" "}

                          {

                            chapter.title

                          }

                        </option>

                      )

                    )}

                  </select>

                </div>

              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                  <div>

                    <p className="text-sm font-black text-blue-900">

                      Assign to students

                    </p>

                    <p className="mt-1 text-xs text-blue-700">

                      If students are selected,

                      only those students can

                      access this resource.

                    </p>

                  </div>

                  <div className="flex gap-2">

                    <button

                      type="button"

                      onClick={

                        selectAllFilteredStudents

                      }

                      className="rounded-lg bg-white px-3 py-2 text-xs font-black text-blue-700"

                    >

                      Select all

                    </button>

                    <button

                      type="button"

                      onClick={

                        clearStudents

                      }

                      className="rounded-lg bg-white px-3 py-2 text-xs font-black text-red-600"

                    >

                      Clear

                    </button>

                  </div>

                </div>

                <input

                  value={

                    studentSearch

                  }

                  onChange={(event) =>

                    setStudentSearch(

                      event.target

                        .value

                    )

                  }

                  placeholder="Search student by name, email, mobile or ID..."

                  className="mt-4 w-full rounded-xl border bg-white px-4 py-3"

                />

                <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border bg-white">

                  {filteredStudents.length ===

                  0 ? (

                    <p className="p-4 text-sm text-slate-500">

                      No students found.

                    </p>

                  ) : (

                    filteredStudents.map(

                      (student) => {

                        const checked =

                          selectedStudentIds.includes(

                            student.id

                          );

                        return (

                          <label

                            key={

                              student.id

                            }

                            className="flex cursor-pointer items-center gap-3 border-b px-4 py-3 last:border-0 hover:bg-slate-50"

                          >

                            <input

                              type="checkbox"

                              checked={

                                checked

                              }

                              onChange={() =>

                                toggleStudent(

                                  student.id

                                )

                              }

                              className="h-4 w-4"

                            />

                            <div className="min-w-0">

                              <p className="truncate text-sm font-black">

                                {getStudentName(

                                  student

                                )}

                              </p>

                              <p className="truncate text-xs text-slate-400">

                                {student.studentCode ||

                                  "No student ID"}{" "}

                                •{" "}

                                {student.user.mobile}

                              </p>

                            </div>

                          </label>

                        );

                      }

                    )

                  )}

                </div>

                <p className="mt-3 text-xs font-bold text-blue-800">

                  {

                    selectedStudentIds.length

                  }{" "}

                  student

                  {selectedStudentIds.length !==

                  1

                    ? "s"

                    : ""}{" "}

                  selected

                </p>

              </div>

              <div>

                <label className="text-sm font-black">

                  Resource file

                </label>

                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-[#075b9f] hover:bg-blue-50">
                    <span aria-hidden="true">📱</span>
                    <span>Choose from Device</span>
                    <input
                      key={fileInputKey}
                      type="file"
                      accept=".pdf,.mp4,.webm,.mov,.doc,.docx,.ppt,.pptx,application/pdf,video/mp4,video/webm,video/quicktime,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={chooseFromGoogleDrive}
                    disabled={googleDriveLoading || saving}
                    className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-[#075b9f] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden="true">☁️</span>
                    {googleDriveLoading ? "Opening Google Drive..." : "Choose from Google Drive"}
                  </button>
                </div>

                {selectedFile && (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    Selected file: <span className="font-bold">{selectedFile.name}</span>
                    <span className="ml-2 text-xs text-slate-500">({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                  </p>
                )}

                {editing && (

                  <p className="mt-2 text-xs text-slate-400">

                    Leave empty to keep the

                    existing file.

                  </p>

                )}

              </div>

              <div className="flex justify-end gap-3 pt-3">

                <button

                  type="button"

                  onClick={closeForm}

                  disabled={saving}

                  className="rounded-xl border px-5 py-3 text-sm font-black"

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  disabled={saving}

                  className="rounded-xl bg-[#075b9f] px-6 py-3 text-sm font-black text-white disabled:opacity-50"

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