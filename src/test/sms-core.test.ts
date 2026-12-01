import { describe, expect, it } from "vitest";
import { computeBangladeshGrade } from "@/data/schoolData";
import { computeGradeAndGpa, hasPermission, isValidSafeUrl, type AuthUserRecord } from "@/server/sms";

describe("Bangladesh grading & GPA calculation", () => {
  it("computes accurate letter grades and GPA across boundaries", () => {
    expect(computeBangladeshGrade(80, 100)).toEqual({ grade: "A+", gpa: 5.0, percent: 80 });
    expect(computeBangladeshGrade(75, 100)).toEqual({ grade: "A", gpa: 4.0, percent: 75 });
    expect(computeBangladeshGrade(60, 100)).toEqual({ grade: "A-", gpa: 3.5, percent: 60 });
    expect(computeBangladeshGrade(50, 100)).toEqual({ grade: "B", gpa: 3.0, percent: 50 });
    expect(computeBangladeshGrade(40, 100)).toEqual({ grade: "C", gpa: 2.0, percent: 40 });
    expect(computeBangladeshGrade(33, 100)).toEqual({ grade: "D", gpa: 1.0, percent: 33 });
    expect(computeBangladeshGrade(32, 100)).toEqual({ grade: "F", gpa: 0.0, percent: 32 });
    expect(computeGradeAndGpa(45, 50)).toEqual({ grade: "A+", gpa: 5.0, percent: 90 });
  });
});

describe("Server RBAC & URL validation", () => {
  const superAdmin: AuthUserRecord = {
    _id: "1",
    username: "super",
    usernameNormalized: "super",
    role: "superadmin",
    status: "active",
  };
  const restrictedAdmin: AuthUserRecord = {
    _id: "2",
    username: "ops",
    usernameNormalized: "ops",
    role: "admin",
    status: "active",
    permissions: ["students", "attendance"],
  };
  const studentUser: AuthUserRecord = {
    _id: "3",
    username: "stu1",
    usernameNormalized: "stu1",
    role: "student",
    status: "active",
    linkedStudentId: "STU-2026-0001",
  };

  it("enforces role and permission checks properly", () => {
    expect(hasPermission(superAdmin, "fees")).toBe(true);
    expect(hasPermission(restrictedAdmin, "students")).toBe(true);
    expect(hasPermission(restrictedAdmin, "fees")).toBe(false);
    expect(hasPermission(studentUser, "students")).toBe(false);
    expect(hasPermission(null, "cms")).toBe(false);
  });

  it("rejects unsafe javascript: or invalid URLs", () => {
    expect(isValidSafeUrl("https://example.com/photo.jpg")).toBe(true);
    expect(isValidSafeUrl("/admission")).toBe(true);
    expect(isValidSafeUrl("javascript:alert(1)")).toBe(false);
  });
});
