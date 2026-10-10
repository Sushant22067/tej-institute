-- CreateTable
CREATE TABLE "FacultyCourse" (
    "id" TEXT NOT NULL,
    "facultyProfileId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FacultyCourse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FacultyCourse_facultyProfileId_idx" ON "FacultyCourse"("facultyProfileId");

-- CreateIndex
CREATE INDEX "FacultyCourse_courseId_idx" ON "FacultyCourse"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "FacultyCourse_facultyProfileId_courseId_key" ON "FacultyCourse"("facultyProfileId", "courseId");

-- AddForeignKey
ALTER TABLE "FacultyCourse" ADD CONSTRAINT "FacultyCourse_facultyProfileId_fkey" FOREIGN KEY ("facultyProfileId") REFERENCES "FacultyProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FacultyCourse" ADD CONSTRAINT "FacultyCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
