import {
  assembly,
  boysAlpona,
  building,
  classHall,
  classroom,
  computerClass,
  culturalGuests,
  exam,
  girlsAlpona,
  parade,
  prize1,
  prize2,
  procession,
  treePlanting,
  treePlantingGroup,
} from "./photos";
import type { DownloadItem, SyllabusItem, VideoItem } from "./types";

export const CLASS_LIST = ["৬ষ্ঠ শ্রেণি", "৭ম শ্রেণি", "৮ম শ্রেণি", "৯ম শ্রেণি", "১০ম শ্রেণি"];
export const CLASS_OPTIONS = [
  { value: "Class 6", labelBn: "৬ষ্ঠ শ্রেণি", labelEn: "Class 6" },
  { value: "Class 7", labelBn: "৭ম শ্রেণি", labelEn: "Class 7" },
  { value: "Class 8", labelBn: "৮ম শ্রেণি", labelEn: "Class 8" },
  { value: "Class 9", labelBn: "৯ম শ্রেণি", labelEn: "Class 9" },
  { value: "Class 10", labelBn: "১০ম শ্রেণি", labelEn: "Class 10" },
];

export const DAYS_OF_WEEK = [
  { value: "Sunday", labelBn: "রবিবার", labelEn: "Sunday" },
  { value: "Monday", labelBn: "সোমবার", labelEn: "Monday" },
  { value: "Tuesday", labelBn: "মঙ্গলবার", labelEn: "Tuesday" },
  { value: "Wednesday", labelBn: "বুধবার", labelEn: "Wednesday" },
  { value: "Thursday", labelBn: "বৃহস্পতিবার", labelEn: "Thursday" },
];

export const BD_GRADING_SCALE = [
  { grade: "A+", gpa: 5.0, minPercent: 80, range: "80 - 100" },
  { grade: "A", gpa: 4.0, minPercent: 70, range: "70 - 79" },
  { grade: "A-", gpa: 3.5, minPercent: 60, range: "60 - 69" },
  { grade: "B", gpa: 3.0, minPercent: 50, range: "50 - 59" },
  { grade: "C", gpa: 2.0, minPercent: 40, range: "40 - 49" },
  { grade: "D", gpa: 1.0, minPercent: 33, range: "33 - 39" },
  { grade: "F", gpa: 0.0, minPercent: 0, range: "0 - 32" },
];

export function computeBangladeshGrade(obtained: number, fullMarks = 100) {
  const safeFull = fullMarks > 0 ? fullMarks : 100;
  const percent = Math.max(0, Math.min(100, (obtained / safeFull) * 100));
  const tier = BD_GRADING_SCALE.find((t) => percent >= t.minPercent) ?? BD_GRADING_SCALE[BD_GRADING_SCALE.length - 1]!;
  return { grade: tier.grade, gpa: tier.gpa, percent: Number(percent.toFixed(2)) };
}

export const defaultVideos: VideoItem[] = [
  {
    id: 1,
    title: "বার্ষিক সাংস্কৃতিক অনুষ্ঠান ও পুরস্কার বিতরণ",
    titleEn: "Annual Cultural Program & Prize Giving Highlights",
    description: "বিদ্যালয় প্রাঙ্গণে অনুষ্ঠিত সাংস্কৃতিক পরিবেশনা ও কৃতী শিক্ষার্থীদের পুরস্কার প্রদান।",
    descriptionEn: "Cultural performances and award ceremony for meritorious students on campus.",
    category: "সাংস্কৃতিক",
    categoryEn: "Cultural",
    thumbnail: culturalGuests,
    videoUrl: "",
    date: "২০২৬",
  },
  {
    id: 2,
    title: "বার্ষিক ক্রীড়া ও কুচকাওয়াজ প্রদর্শনী",
    titleEn: "Annual Sports & Parade Exhibition",
    description: "শিক্ষার্থীদের শারীরিক কসরত, মার্চপাস্ট ও ক্রীড়া প্রতিযোগিতার খণ্ডচিত্র।",
    descriptionEn: "Highlights from student physical drills, march-past, and annual sports day.",
    category: "ক্রীড়া",
    categoryEn: "Sports",
    thumbnail: parade,
    videoUrl: "",
    date: "২০২৬",
  },
  {
    id: 3,
    title: "সবুজ ক্যাম্পাস বৃক্ষরোপণ কর্মসূচি",
    titleEn: "Green Campus Tree Planting Drive",
    description: "শিক্ষক ও শিক্ষার্থীদের যৌথ উদ্যোগে বিদ্যালয় প্রাঙ্গণে বৃক্ষরোপণ অভিযান।",
    descriptionEn: "Teachers and students planting saplings together across the school grounds.",
    category: "ক্যাম্পাস",
    categoryEn: "Campus",
    thumbnail: treePlantingGroup,
    videoUrl: "",
    date: "২০২৬",
  },
  {
    id: 4,
    title: "কম্পিউটার ও আইসিটি ব্যবহারিক ক্লাস",
    titleEn: "Computer & ICT Practical Session",
    description: "ল্যাপটপ ও মাল্টিমিডিয়া ব্যবহার করে হাতে-কলমে তথ্য ও যোগাযোগ প্রযুক্তি শিক্ষা।",
    descriptionEn: "Hands-on Information and Communication Technology training with laptops.",
    category: "একাডেমিক",
    categoryEn: "Academic",
    thumbnail: computerClass,
    videoUrl: "",
    date: "২০২৬",
  },
];

export const defaultDownloads: DownloadItem[] = [
  {
    id: 1,
    title: "অনলাইন ভর্তি আবেদন ও ফরম প্রিন্ট",
    titleEn: "Online Admission Application & Printable Form",
    category: "ভর্তি",
    categoryEn: "Admission",
    description: "নতুন শিক্ষাবর্ষে ভর্তির নির্দেশনা ও প্রিন্টযোগ্য আবেদন তথ্য।",
    descriptionEn: "Admission guidelines and printable application instructions for the new year.",
    fileUrl: "/admission",
    updatedAt: "২০২৬",
  },
  {
    id: 2,
    title: "শ্রেণিভিত্তিক ক্লাস রুটিন (৬ষ্ঠ–১০ম)",
    titleEn: "Class Routine (Class 6–10)",
    category: "রুটিন",
    categoryEn: "Routine",
    description: "সকল শ্রেণি ও শাখার সাপ্তাহিক ক্লাস সময়সূচি এবং প্রিন্ট/পিডিএফ কপি।",
    descriptionEn: "Weekly class timetable for all grades and sections with print/PDF support.",
    fileUrl: "/class-routine",
    updatedAt: "২০২৬",
  },
  {
    id: 3,
    title: "একাডেমিক ক্যালেন্ডার ও ছুটির তালিকা",
    titleEn: "Academic Calendar & Holiday List",
    category: "ক্যালেন্ডার",
    categoryEn: "Calendar",
    description: "শিক্ষাবর্ষের পরীক্ষা, ছুটি, অনুষ্ঠান ও অভিভাবক সভার পূর্ণাঙ্গ সময়সূচি।",
    descriptionEn: "Full schedule of exams, holidays, events, and parent meetings.",
    fileUrl: "/academic-calendar",
    updatedAt: "২০২৬",
  },
  {
    id: 4,
    title: "শিক্ষাক্রম ও বিষয়ভিত্তিক সিলেবাস",
    titleEn: "Curriculum & Subject-wise Syllabus",
    category: "সিলেবাস",
    categoryEn: "Syllabus",
    description: "জাতীয় শিক্ষাক্রম অনুযায়ী ৬ষ্ঠ থেকে ১০ম শ্রেণির বিষয় ও নম্বর বণ্টন।",
    descriptionEn: "NCTB subject list and mark distribution for Class 6 to Class 10.",
    fileUrl: "/academic-program",
    updatedAt: "২০২৬",
  },
  {
    id: 5,
    title: "বিদ্যালয়ের আচরণবিধি ও নিয়মাবলি",
    titleEn: "School Code of Conduct & Rules",
    category: "নিয়মাবলি",
    categoryEn: "Rules",
    description: "উপস্থিতি, পোশাক, শৃঙ্খলা ও পরীক্ষার নিয়মাবলি-সংক্রান্ত নির্দেশিকা।",
    descriptionEn: "Guidelines on attendance, school uniform, discipline, and examinations.",
    fileUrl: "/rules",
    updatedAt: "২০২৬",
  },
];

export const defaultSyllabus: SyllabusItem[] = [
  {
    id: 1,
    className: "Class 6",
    group: "General",
    subjectCode: "101",
    subjectBn: "বাংলা",
    subjectEn: "Bangla",
    topicsBn: "গদ্য, পদ্য, ব্যাকরণ ও নির্মিতি (সৃজনশীল ও বহুনির্বাচনি)",
    topicsEn: "Prose, Poetry, Grammar & Composition (Creative & MCQ)",
    marksDistribution: "সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০",
  },
  {
    id: 2,
    className: "Class 6",
    group: "General",
    subjectCode: "107",
    subjectBn: "ইংরেজি",
    subjectEn: "English",
    topicsBn: "Reading Comprehension, Grammar, Paragraph & Letter Writing",
    topicsEn: "Reading Comprehension, Grammar, Paragraph & Letter Writing",
    marksDistribution: "লিখিত ১০০ (Listening/Speaking মূল্যায়নসহ)",
  },
  {
    id: 3,
    className: "Class 6",
    group: "General",
    subjectCode: "109",
    subjectBn: "গণিত",
    subjectEn: "Mathematics",
    topicsBn: "পাটিগণিত, বীজগণিতের প্রাথমিক ধারণা, জ্যামিতি ও তথ্য-উপাত্ত",
    topicsEn: "Arithmetic, Introductory Algebra, Geometry & Statistics",
    marksDistribution: "সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০",
  },
  {
    id: 4,
    className: "Class 8",
    group: "General",
    subjectCode: "127",
    subjectBn: "বিজ্ঞান",
    subjectEn: "Science",
    topicsBn: "জীবজগৎ, পরমাণুর গঠন, রাসায়নিক বিক্রিয়া, আলো ও মহাবিশ্ব",
    topicsEn: "Living World, Atomic Structure, Chemical Reactions, Light & Universe",
    marksDistribution: "সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০",
  },
  {
    id: 5,
    className: "Class 9",
    group: "Science",
    subjectCode: "136",
    subjectBn: "পদার্থবিজ্ঞান",
    subjectEn: "Physics",
    topicsBn: "ভৌত রাশি ও পরিমাপ, গতি, বল, কাজ-ক্ষমতা-শক্তি, তরঙ্গ ও শব্দ",
    topicsEn: "Physical Quantities, Motion, Force, Work-Power-Energy, Waves & Sound",
    marksDistribution: "তত্ত্বীয় ৭৫ (CQ ৫০ + MCQ ২৫) + ব্যবহারিক ২৫ = ১০০",
  },
  {
    id: 6,
    className: "Class 9",
    group: "Science",
    subjectCode: "137",
    subjectBn: "রসায়ন",
    subjectEn: "Chemistry",
    topicsBn: "পদার্থের অবস্থা, পরমাণুর মডেল, পর্যায় সারণি, রাসায়নিক বন্ধন ও মোল",
    topicsEn: "States of Matter, Atomic Model, Periodic Table, Chemical Bonds & Mole",
    marksDistribution: "তত্ত্বীয় ৭৫ (CQ ৫০ + MCQ ২৫) + ব্যবহারিক ২৫ = ১০০",
  },
  {
    id: 7,
    className: "Class 9",
    group: "Humanities",
    subjectCode: "153",
    subjectBn: "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা",
    subjectEn: "History of Bangladesh & World Civilization",
    topicsBn: "প্রাচীন বাংলা, মধ্যযুগীয় ইতিহাস, ভাষা আন্দোলন ও মুক্তিযুদ্ধ",
    topicsEn: "Ancient Bengal, Medieval History, Language Movement & Liberation War",
    marksDistribution: "সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০",
  },
  {
    id: 8,
    className: "Class 9",
    group: "Business Studies",
    subjectCode: "146",
    subjectBn: "হিসাববিজ্ঞান",
    subjectEn: "Accounting",
    topicsBn: "লেনদেন, দুতরফা দাখিলা পদ্ধতি, জাবেদা, খতিয়ান ও রেওয়ামিল",
    topicsEn: "Transactions, Double Entry System, Journal, Ledger & Trial Balance",
    marksDistribution: "সৃজনশীল ৭০ + বহুনির্বাচনি ৩০ = ১০০",
  },
];

export type PublicTeacher = {
  id: string;
  teacherId: string;
  nameBn: string;
  nameEn: string;
  photo: string;
  designation: string;
  designationEn: string;
  department: string;
  departmentEn: string;
  subject: string;
  qualification: string;
  experience: string;
  responsibilities: string;
  bio: string;
  bioEn: string;
  type: "teacher" | "staff";
  joinDate: string;
};

export const fallbackTeachers: PublicTeacher[] = [
  {
    id: "sample-t-1",
    teacherId: "T-001",
    nameBn: "প্রধান শিক্ষক (তথ্য যাচাইাধীন)",
    nameEn: "Head Teacher (Verification Pending)",
    photo: "",
    designation: "প্রধান শিক্ষক",
    designationEn: "Head Teacher",
    department: "প্রশাসন",
    departmentEn: "Administration",
    subject: "বিদ্যালয় পরিচালনা ও একাডেমিক তত্ত্বাবধান",
    qualification: "বিদ্যালয় কর্তৃপক্ষ কর্তৃক হালনাগাদ করা হবে",
    experience: "প্রশাসনিক দায়িত্ব",
    responsibilities: "সার্বিক একাডেমিক ও প্রশাসনিক তত্ত্বাবধান",
    bio: "বর্তমান প্রধান শিক্ষকের হালনাগাদ প্রোফাইল ও ছবি এডমিন প্যানেল থেকে যুক্ত হলে এখানে প্রদর্শিত হবে।",
    bioEn: "Verified profile and photo of the current Head Teacher will appear here once updated from the Admin Panel.",
    type: "teacher",
    joinDate: "",
  },
  {
    id: "sample-t-2",
    teacherId: "T-002",
    nameBn: "সহকারী শিক্ষক — বাংলা ও মানবিক বিভাগ",
    nameEn: "Assistant Teacher — Bangla & Humanities",
    photo: "",
    designation: "সহকারী শিক্ষক",
    designationEn: "Assistant Teacher",
    department: "বাংলা ও মানবিক",
    departmentEn: "Bangla & Humanities",
    subject: "বাংলা ও বাংলাদেশ ও বিশ্বপরিচয়",
    qualification: "স্নাতকোত্তর, বি.এড",
    experience: "মাধ্যমিক পাঠদান",
    responsibilities: "শ্রেণি পাঠদান, সাংস্কৃতিক ও সাহিত্য ক্লাব সমন্বয়",
    bio: "এটি একটি নমুনা প্রোফাইল কাঠামো; বিদ্যালয় অফিস থেকে শিক্ষকের প্রকৃত নাম ও তথ্য এডমিন প্যানেলে সংরক্ষণ করা যাবে।",
    bioEn: "Sample faculty directory entry; actual teacher details can be entered and published by the school office via Admin Panel.",
    type: "teacher",
    joinDate: "",
  },
  {
    id: "sample-t-3",
    teacherId: "T-003",
    nameBn: "সহকারী শিক্ষক — বিজ্ঞান ও গণিত বিভাগ",
    nameEn: "Assistant Teacher — Science & Mathematics",
    photo: "",
    designation: "সহকারী শিক্ষক",
    designationEn: "Assistant Teacher",
    department: "বিজ্ঞান ও গণিত",
    departmentEn: "Science & Mathematics",
    subject: "গণিত, পদার্থবিজ্ঞান ও রসায়ন",
    qualification: "বি.এসসি (অনার্স), বি.এড",
    experience: "বিজ্ঞানাগার ও পাঠদান",
    responsibilities: "বিজ্ঞানাগার পরিচালনা ও বিজ্ঞান ক্লাব তত্ত্বাবধান",
    bio: "এটি একটি নমুনা প্রোফাইল কাঠামো; বিদ্যালয় অফিস থেকে শিক্ষকের প্রকৃত নাম ও তথ্য এডমিন প্যানেলে সংরক্ষণ করা যাবে।",
    bioEn: "Sample faculty directory entry; actual teacher details can be entered and published by the school office via Admin Panel.",
    type: "teacher",
    joinDate: "",
  },
  {
    id: "sample-t-4",
    teacherId: "T-004",
    nameBn: "সহকারী শিক্ষক — তথ্য ও যোগাযোগ প্রযুক্তি",
    nameEn: "Assistant Teacher — ICT",
    photo: "",
    designation: "সহকারী শিক্ষক (আইসিটি)",
    designationEn: "Assistant Teacher (ICT)",
    department: "তথ্য ও যোগাযোগ প্রযুক্তি",
    departmentEn: "ICT & Computer",
    subject: "তথ্য ও যোগাযোগ প্রযুক্তি",
    qualification: "স্নাতক / ডিপ্লোমা ইন কম্পিউটার সায়েন্স",
    experience: "ল্যাব ও মাল্টিমিডিয়া ক্লাস",
    responsibilities: "কম্পিউটার ল্যাব পরিচালনা ও ডিজিটাল কন্টেন্ট",
    bio: "ল্যাপটপ ও মাল্টিমিডিয়া শ্রেণিকক্ষে শিক্ষার্থীদের হাতে-কলমে আইসিটি শিক্ষা প্রদান।",
    bioEn: "Guiding students through hands-on ICT sessions and multimedia learning.",
    type: "teacher",
    joinDate: "",
  },
  {
    id: "sample-s-1",
    teacherId: "S-001",
    nameBn: "অফিস সহকারী / হিসাবরক্ষক",
    nameEn: "Office Assistant / Accountant",
    photo: "",
    designation: "অফিস সহকারী",
    designationEn: "Office Assistant",
    department: "অফিস ও প্রশাসন",
    departmentEn: "Office & Administration",
    subject: "দাপ্তরিক নথিপত্র ও শিক্ষার্থী সেবা",
    qualification: "বিদ্যালয় অফিস নির্ধারিত",
    experience: "দাপ্তরিক ব্যবস্থাপনা",
    responsibilities: "ভর্তি আবেদন, প্রত্যয়নপত্র, টিউশন ফি ও দাপ্তরিক কাজ",
    bio: "বিদ্যালয়ের দৈনন্দিন দাপ্তরিক কার্যক্রম ও অভিভাবক সেবায় নিয়োজিত কর্মচারী প্রোফাইল।",
    bioEn: "Staff profile supporting daily administrative services, certificates, and admission desk.",
    type: "staff",
    joinDate: "",
  },
];

export const fallbackAcademicEvents = [
  {
    id: "cal-1",
    titleBn: "নতুন শিক্ষাবর্ষ ও বই বিতরণ উৎসব",
    titleEn: "New Academic Year & Textbook Distribution",
    descriptionBn: "সকল শ্রেণির শিক্ষার্থীদের মাঝে সরকারি বিনামূল্যের পাঠ্যবই বিতরণ ও ক্লাস শুরু।",
    descriptionEn: "Distribution of government textbooks and commencement of classes for all grades.",
    category: "event",
    startDate: "2026-01-01",
    endDate: "2026-01-05",
    academicYear: "2026",
    audience: "সকল শিক্ষার্থী",
  },
  {
    id: "cal-2",
    titleBn: "আন্তর্জাতিক মাতৃভাষা দিবস ও শহিদ দিবস",
    titleEn: "International Mother Language Day",
    descriptionBn: "প্রভাতফেরি, শহিদ মিনারে পুষ্পস্তবক অর্পণ, রচনা ও চিত্রাঙ্কন প্রতিযোগিতা।",
    descriptionEn: "Morning procession, floral tribute at Shaheed Minar, essay and art competitions.",
    category: "co-curricular",
    startDate: "2026-02-21",
    endDate: "2026-02-21",
    academicYear: "2026",
    audience: "সকল শিক্ষার্থী ও শিক্ষক",
  },
  {
    id: "cal-3",
    titleBn: "অর্ধবার্ষিক মূল্যায়ন ও পরীক্ষা",
    titleEn: "Half-Yearly Assessment & Examination",
    descriptionBn: "৬ষ্ঠ থেকে ১০ম শ্রেণির অর্ধবার্ষিক পরীক্ষার সময়সূচি ও মূল্যায়ন কার্যক্রম।",
    descriptionEn: "Half-yearly examinations for Classes 6 through 10.",
    category: "exam",
    startDate: "2026-06-15",
    endDate: "2026-06-28",
    academicYear: "2026",
    audience: "৬ষ্ঠ–১০ম শ্রেণি",
  },
  {
    id: "cal-4",
    titleBn: "অভিভাবক সমাবেশ ও প্রগতিপত্র পর্যালোচনা",
    titleEn: "Parent-Teacher Meeting & Progress Review",
    descriptionBn: "শিক্ষার্থীদের উপস্থিতি, পড়ালেখার অগ্রগতি ও আচরণগত উন্নয়ন নিয়ে অভিভাবকদের সাথে মতবিনিময়।",
    descriptionEn: "Discussion with guardians on student attendance, academic progress, and conduct.",
    category: "meeting",
    startDate: "2026-07-18",
    endDate: "2026-07-18",
    academicYear: "2026",
    audience: "অভিভাবক ও শিক্ষক",
  },
  {
    id: "cal-5",
    titleBn: "বার্ষিক পরীক্ষা ও ফলাফল প্রকাশ",
    titleEn: "Annual Examination & Result Publication",
    descriptionBn: "শিক্ষাবর্ষের চূড়ান্ত বার্ষিক পরীক্ষা ও শ্রেণি উত্তীর্ণ ফলাফল ঘোষণা।",
    descriptionEn: "Final annual examinations and promotion result publication.",
    category: "exam",
    startDate: "2026-11-22",
    endDate: "2026-12-10",
    academicYear: "2026",
    audience: "৬ষ্ঠ–৯ম শ্রেণি",
  },
];

export const fallbackRoutines = [
  { id: "r-1", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Sunday", period: 1, startTime: "10:00", endTime: "10:45", subjectCode: "101", subjectName: "বাংলা", teacherName: "সহকারী শিক্ষক (বাংলা)", room: "১০১" },
  { id: "r-2", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Sunday", period: 2, startTime: "10:45", endTime: "11:30", subjectCode: "107", subjectName: "ইংরেজি", teacherName: "সহকারী শিক্ষক (ইংরেজি)", room: "১০১" },
  { id: "r-3", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Sunday", period: 3, startTime: "11:30", endTime: "12:15", subjectCode: "109", subjectName: "গণিত", teacherName: "সহকারী শিক্ষক (গণিত)", room: "১০১" },
  { id: "r-4", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Sunday", period: 4, startTime: "12:45", endTime: "13:30", subjectCode: "127", subjectName: "বিজ্ঞান", teacherName: "সহকারী শিক্ষক (বিজ্ঞান)", room: "১০১" },
  { id: "r-5", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Monday", period: 1, startTime: "10:00", endTime: "10:45", subjectCode: "109", subjectName: "গণিত", teacherName: "সহকারী শিক্ষক (গণিত)", room: "১০১" },
  { id: "r-6", academicYear: "2026", className: "Class 6", section: "A", shift: "Day", day: "Monday", period: 2, startTime: "10:45", endTime: "11:30", subjectCode: "154", subjectName: "তথ্য ও যোগাযোগ প্রযুক্তি", teacherName: "সহকারী শিক্ষক (আইসিটি)", room: "ICT Lab" },
  { id: "r-7", academicYear: "2026", className: "Class 9", section: "A", shift: "Day", day: "Sunday", period: 1, startTime: "10:00", endTime: "10:45", subjectCode: "136", subjectName: "পদার্থবিজ্ঞান", teacherName: "সহকারী শিক্ষক (বিজ্ঞান)", room: "২০২" },
  { id: "r-8", academicYear: "2026", className: "Class 9", section: "A", shift: "Day", day: "Sunday", period: 2, startTime: "10:45", endTime: "11:30", subjectCode: "137", subjectName: "রসায়ন", teacherName: "সহকারী শিক্ষক (বিজ্ঞান)", room: "২০২" },
  { id: "r-9", academicYear: "2026", className: "Class 9", section: "A", shift: "Day", day: "Sunday", period: 3, startTime: "11:30", endTime: "12:15", subjectCode: "109", subjectName: "উচ্চতর গণিত", teacherName: "সহকারী শিক্ষক (গণিত)", room: "২০২" },
];

export const fallbackBooks = [
  { id: "b-1", bookId: "LIB-101", title: "বাংলা সাহিত্যের ইতিহাস", author: "ড. মুহম্মদ শহীদুল্লাহ", category: "সাহিত্য ও রেফারেন্স", publisher: "বাংলা একাডেমি", shelf: "A-1", totalCopies: 5, availableCopies: 4 },
  { id: "b-2", bookId: "LIB-102", title: "একাত্তরের দিনগুলি", author: "জাহানারা ইমাম", category: "মুক্তিযুদ্ধ ও ইতিহাস", publisher: "সন্ধানী প্রকাশনী", shelf: "B-2", totalCopies: 6, availableCopies: 6 },
  { id: "b-3", bookId: "LIB-103", title: "মাধ্যমিক পদার্থবিজ্ঞান সহায়িকা", author: "বিজ্ঞান বিভাগ সংকলন", category: "বিজ্ঞান", publisher: "শিক্ষা প্রকাশন", shelf: "C-1", totalCopies: 8, availableCopies: 7 },
  { id: "b-4", bookId: "LIB-104", title: "English Grammar & Composition", author: "Raymond Murphy", category: "Language", publisher: "Cambridge", shelf: "D-3", totalCopies: 4, availableCopies: 3 },
];

export const CLUBS_DATA = [
  {
    id: "science",
    nameBn: "বিজ্ঞান ও গণিত ক্লাব",
    nameEn: "Science & Math Club",
    image: classroom,
    scheduleBn: "প্রতি বৃহস্পতিবার টিফিনের পর",
    scheduleEn: "Thursdays after tiffin break",
    summaryBn: "বিজ্ঞান মেলা, প্রজেক্ট তৈরি, গণিত অলিম্পিয়াড প্রস্তুতি ও কুইজ প্রতিযোগিতা পরিচালনা করে।",
    summaryEn: "Organizes science fairs, project exhibitions, Math Olympiad prep, and quizzes.",
  },
  {
    id: "ict",
    nameBn: "কম্পিউটার ও আইসিটি ক্লাব",
    nameEn: "Computer & ICT Club",
    image: computerClass,
    scheduleBn: "সাপ্তাহিক ব্যবহারিক সেশন",
    scheduleEn: "Weekly practical sessions",
    summaryBn: "ল্যাপটপ ব্যবহার, টাইপিং, প্রেজেন্টেশন, নিরাপদ ইন্টারনেট ও প্রাথমিক কোডিং শেখা।",
    summaryEn: "Hands-on sessions on laptops, presentations, safe internet use, and introductory coding.",
  },
  {
    id: "cultural",
    nameBn: "সাংস্কৃতিক, সাহিত্য ও বিতর্ক ক্লাব",
    nameEn: "Cultural, Literary & Debate Club",
    image: culturalGuests,
    scheduleBn: "জাতীয় দিবস ও সাপ্তাহিক অনুশীলন",
    scheduleEn: "National observances & weekly practice",
    summaryBn: "আবৃত্তি, বিতর্ক, দেয়ালিকা প্রকাশ, আলপনা আঁকা ও বার্ষিক সাংস্কৃতিক অনুষ্ঠান আয়োজন।",
    summaryEn: "Recitation, debate, wall magazines, alpana art, and annual cultural programs.",
  },
  {
    id: "green",
    nameBn: "সবুজ ক্যাম্পাস ও পরিবেশ ক্লাব",
    nameEn: "Green Campus & Environment Club",
    image: treePlanting,
    scheduleBn: "মাসিক পরিচ্ছন্নতা ও বৃক্ষরোপণ",
    scheduleEn: "Monthly clean-up & plantation",
    summaryBn: "বৃক্ষরোপণ, বাগান পরিচর্যা ও পরিচ্ছন্ন বিদ্যালয় প্রাঙ্গণ গড়তে শিক্ষার্থীদের স্বেচ্ছাসেবী উদ্যোগ।",
    summaryEn: "Student-led tree planting, gardening, and campus cleanliness initiatives.",
  },
];

export const SPORTS_GALLERY = [
  { image: parade, captionBn: "বার্ষিক ক্রীড়া কুচকাওয়াজ", captionEn: "Annual Sports Parade" },
  { image: assembly, captionBn: "প্রাতঃকালীন সমাবেশ ও পিটি", captionEn: "Morning Assembly & PT" },
  { image: prize1, captionBn: "ক্রীড়া পুরস্কার বিতরণ", captionEn: "Sports Prize Distribution" },
  { image: prize2, captionBn: "বিজয়ী শিক্ষার্থীদের সম্মাননা", captionEn: "Awarding Winning Students" },
];

export const CAMPUS_GALLERY = [
  { image: building, captionBn: "একাডেমিক ভবন", captionEn: "Academic Building" },
  { image: classHall, captionBn: "পরীক্ষা ও অনুষ্ঠান হল", captionEn: "Examination & Assembly Hall" },
  { image: exam, captionBn: "শৃঙ্খলাবদ্ধ পরীক্ষা কক্ষ", captionEn: "Exam Room Supervision" },
  { image: girlsAlpona, captionBn: "সাংস্কৃতিক আয়োজন", captionEn: "Cultural Activities" },
  { image: boysAlpona, captionBn: "সৃজনশীল ক্যাম্পাস চর্চা", captionEn: "Creative Campus Activities" },
  { image: procession, captionBn: "প্রভাতফেরি ও জাতীয় দিবস", captionEn: "National Day Procession" },
];

export const SCHOOL_RULES = [
  {
    titleBn: "উপস্থিতি ও সময়ানুবর্তিতা",
    titleEn: "Attendance & Punctuality",
    itemsBn: [
      "প্রতিদিন সকাল ৯:৪৫ মিনিটের মধ্যে বিদ্যালয়ে উপস্থিত হয়ে প্রাতঃকালীন সমাবেশে অংশগ্রহণ করতে হবে।",
      "ন্যূনতম ৭৫% উপস্থিতি না থাকলে বার্ষিক বা বোর্ড পরীক্ষায় অংশগ্রহণের অনুমতি দেওয়া হবে না।",
      "অসুস্থতা বা জরুরি কারণে অনুপস্থিত থাকলে অভিভাবকের লিখিত আবেদন জমা দিতে হবে।",
    ],
    itemsEn: [
      "Students must arrive before 9:45 AM and attend the morning assembly.",
      "Minimum 75% attendance is required to sit for annual and board examinations.",
      "Written leave notes signed by a guardian are required for excused absences.",
    ],
  },
  {
    titleBn: "নির্ধারিত পোশাক ও পরিচ্ছন্নতা",
    titleEn: "School Uniform & Neatness",
    itemsBn: [
      "প্রতিটি শিক্ষার্থীকে বিদ্যালয়ের নির্ধারিত ইউনিফর্ম ও পরিচয়পত্র পরে আসতে হবে।",
      "পোশাক পরিষ্কার-পরিচ্ছন্ন রাখতে হবে এবং নখ ও চুল পরিপাটি রাখতে হবে।",
      "অহেতুক অলংকার বা বিদ্যালয় অনুমোদিত নয় এমন সামগ্রী বহন করা যাবে না।",
    ],
    itemsEn: [
      "Every student must wear the prescribed school uniform and ID card.",
      "Uniforms must be neat and clean with tidy grooming.",
      "Expensive jewelry or unauthorized items are not permitted on campus.",
    ],
  },
  {
    titleBn: "শ্রেণিকক্ষ ও ক্যাম্পাস শৃঙ্খলা",
    titleEn: "Classroom & Campus Discipline",
    itemsBn: [
      "শিক্ষক, কর্মচারী ও সহপাঠীদের প্রতি সর্বদা শালীন ও শ্রদ্ধাশীল আচরণ করতে হবে।",
      "বিদ্যালয় প্রাঙ্গণে মোবাইল ফোন বা ইলেকট্রনিক গেজেট আনা সম্পূর্ণ নিষিদ্ধ (অনুমোদিত ল্যাব ব্যতীত)।",
      "বিদ্যালয়ের আসবাবপত্র, পাঠাগারের বই ও বিজ্ঞানাগারের যন্ত্রপাতির ক্ষতি করলে ক্ষতিপূরণ দিতে হবে।",
    ],
    itemsEn: [
      "Maintain respectful conduct toward teachers, staff, and fellow students at all times.",
      "Personal mobile phones and unauthorized electronic devices are strictly prohibited.",
      "Students are responsible for caring for furniture, library books, and lab equipment.",
    ],
  },
  {
    titleBn: "পরীক্ষার নিয়মাবলি",
    titleEn: "Examination Guidelines",
    itemsBn: [
      "পরীক্ষা শুরুর অন্তত ১৫ মিনিট পূর্বে নির্ধারিত আসনে বসতে হবে এবং প্রবেশপত্র সঙ্গে রাখতে হবে।",
      "পরীক্ষার হলে কোনো প্রকার নকল বা অসদুপায় অবলম্বন করলে পরীক্ষা বাতিল বলে গণ্য হবে।",
      "প্রকাশিত ফলাফল ও প্রগতিপত্রে অভিভাবকের স্বাক্ষর সংগ্রহ করা বাধ্যতামূলক।",
    ],
    itemsEn: [
      "Take seats at least 15 minutes before the exam starts with a valid admit card.",
      "Any unfair means during examinations will result in immediate cancellation.",
      "Guardian review and signature on published progress reports are mandatory.",
    ],
  },
];

export const FAQ_ITEMS = [
  {
    qBn: "আলোকদিয়া উচ্চ বিদ্যালয়ে কোন শ্রেণি পর্যন্ত পাঠদান করা হয়?",
    qEn: "Which classes are taught at Alokdia High School?",
    aBn: "ঢাকা শিক্ষা বোর্ডের অধীনে ৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত মাধ্যমিক স্তরে পাঠদান করা হয়।",
    aEn: "The school offers secondary education from Class 6 to Class 10 under the Dhaka Education Board.",
  },
  {
    qBn: "অনলাইনে ভর্তির আবেদন ও স্ট্যাটাস কীভাবে দেখা যাবে?",
    qEn: "How can I apply for admission online and track application status?",
    aBn: "ভর্তি পেজ (/admission) থেকে অনলাইন ফরম পূরণ করলে একটি Application ID পাওয়া যাবে। সেই ID ও অভিভাবকের ফোন নম্বর দিয়ে স্ট্যাটাস যাচাই করা যাবে।",
    aEn: "Submit the online form on the Admission page (/admission) to receive an Application ID, which can be tracked using the guardian's phone number.",
  },
  {
    qBn: "শিক্ষার্থী ও অভিভাবক কীভাবে নিজেদের উপস্থিতি ও ফলাফল দেখবেন?",
    qEn: "How can students and parents view attendance, fees, and results?",
    aBn: "বিদ্যালয় অফিস থেকে প্রদত্ত ইউজারনেম ও পাসওয়ার্ড দিয়ে Portal Login (/portal) পেজে লগইন করে উপস্থিতি, রুটিন, ফলাফল ও ফি-সংক্রান্ত তথ্য দেখা যাবে।",
    aEn: "Log in to the School Portal (/portal) using the credentials issued by the school office to view attendance, routines, published results, and fee records.",
  },
  {
    qBn: "স্কুলের EIIN নম্বর ও অবস্থান কোথায়?",
    qEn: "What is the school's EIIN number and location?",
    aBn: "স্কুলের EIIN নম্বর ১১৪৩৯৮। অবস্থান: আলোকদিয়া, আলোকদিয়া ইউনিয়ন, মধুপুর, টাঙ্গাইল (পোস্ট কোড ১৯৯৬)।",
    aEn: "The EIIN is 114398. Located at Alokdia, Alokdia Union, Madhupur, Tangail (Postcode 1996).",
  },
];
