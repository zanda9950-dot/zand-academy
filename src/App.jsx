
import { useState, useEffect } from 'react';
import { ID, Permission, Role } from 'appwrite';
import './App.css';

import { tablesDB } from './appwrite';

import {
  loginStudent as appwriteLogin,
  logoutStudent as appwriteLogout,
  isTeacher,
  registerStudent,
  getCurrentUser
} from './auth';

const DATABASE_ID = 'zand_academy';
const RESULTS_TABLE_ID = 'results';

const exams = [
  { icon: '𝄞', title: 'آزمون نت‌خوانی', description: 'تشخیص نام نت‌ها روی خطوط حامل', color: 'gold', tag: 'آموزش نت‌ها' },
  { icon: '♩', title: 'آزمون ریتم', description: 'شناخت کشش نت‌ها و میزان‌ها', color: 'blue', tag: 'تمرین ریتم' },
  { icon: '🥁', title: 'ریتم‌شناسی ساده', description: 'شناخت الگوهای ریتمیک و کشش نت‌ها در سطح مقدماتی', color: 'green', tag: 'سطح آسان' },
  { icon: '🎼', title: 'ریتم‌شناسی سخت', description: 'تشخیص الگوهای پیچیده ریتمیک و ترکیب کشش‌ها', color: 'purple', tag: 'سطح پیشرفته' },
  { icon: '🎵', title: 'دستگاه‌شناسی', description: 'شناخت دستگاه‌ها، آوازها و گوشه‌ها', color: 'purple', tag: 'مبانی موسیقی ایرانی' },
  { icon: '▥', title: 'گزارش پیشرفت', description: 'بررسی نمرات و روند یادگیری', color: 'green', tag: 'عملکرد هنرجو' }
];

const noteNames = ['می', 'فا', 'سل', 'لا', 'سی', 'دو', 'ر', 'می', 'فا'];
const answerOptions = ['دو', 'ر', 'می', 'فا', 'سل', 'لا', 'سی'];

function makeQuestions() {
  return Array.from({ length: 10 }, () => Math.floor(Math.random() * 9));
}

// بانک سؤال‌های آزمون ریتم
const rhythmQuestions = {
  simple: [
    { time: '4/4', notes: ['quarter', 'quarter', 'half'], options: ['سیاه، سیاه، سفید', 'دو سفید', 'چهار چنگ و دو سیاه'], answer: 0 },
    { time: '4/4', notes: ['half', 'half'], options: ['چهار سیاه', 'دو سفید', 'یک گرد'], answer: 1 },
    { time: '4/4', notes: ['quarter', 'quarter', 'quarter', 'quarter'], options: ['دو سفید', 'چهار سیاه', 'یک سفید و دو چنگ'], answer: 1 },
    { time: '4/4', notes: ['whole'], options: ['دو سفید', 'چهار سیاه', 'یک گرد'], answer: 2 },
    { time: '4/4', notes: ['eighth', 'eighth', 'quarter', 'half'], options: ['دو چنگ، یک سیاه، یک سفید', 'چهار سیاه', 'یک سفید و دو سیاه'], answer: 0 },
    { time: '4/4', notes: ['half', 'quarter', 'quarter'], options: ['یک سفید و دو سیاه', 'دو سفید', 'چهار چنگ'], answer: 0 },
    { time: '4/4', notes: ['quarterRest', 'quarter', 'half'], options: ['سکوت سیاه، سیاه، سفید', 'دو سفید', 'گرد'], answer: 0 },
    { time: '4/4', notes: ['quarter', 'eighth', 'eighth', 'quarter', 'quarter'], options: ['سیاه، دو چنگ، دو سیاه', 'دو سفید', 'چهار سیاه'], answer: 0 },
    { time: '4/4', notes: ['halfRest', 'half'], options: ['سکوت سفید و سفید', 'چهار سیاه', 'دو گرد'], answer: 0 },
    { time: '4/4', notes: ['eighth', 'eighth', 'eighth', 'eighth', 'quarter', 'quarter'], options: ['چهار چنگ و دو سیاه', 'دو سفید', 'یک گرد'], answer: 0 }
  ],

  hard: [
    { time: '4/4', notes: ['dottedQuarter', 'eighth', 'half'], options: ['سیاه نقطه‌دار، چنگ، سفید', 'دو سفید', 'چهار سیاه'], answer: 0 },
    { time: '4/4', notes: ['quarter', 'eighthRest', 'eighth', 'half'], options: ['سیاه، سکوت چنگ، چنگ، سفید', 'دو سفید', 'چهار سیاه'], answer: 0 },
    { time: '4/4', notes: ['dottedHalf', 'quarter'], options: ['سفید نقطه‌دار و سیاه', 'سه سیاه و یک چنگ', 'گرد'], answer: 0 },
    { time: '4/4', notes: ['eighth', 'quarter', 'eighth', 'quarter', 'quarter'], options: ['چنگ، سیاه، چنگ، سیاه، سیاه', 'دو سفید', 'چهار سیاه'], answer: 0 },
    { time: '4/4', notes: ['quarterRest', 'eighth', 'eighth', 'half'], options: ['سکوت سیاه، دو چنگ، سفید', 'دو سفید', 'یک گرد'], answer: 0 },
    { time: '4/4', notes: ['dottedQuarter', 'eighth', 'quarter', 'quarter'], options: ['سیاه نقطه‌دار، چنگ، دو سیاه', 'چهار سیاه', 'دو سفید'], answer: 0 },
    { time: '4/4', notes: ['halfRest', 'quarter', 'quarter'], options: ['سکوت سفید و دو سیاه', 'یک گرد', 'دو سفید'], answer: 0 },
    { time: '4/4', notes: ['eighth', 'eighth', 'dottedQuarter', 'eighth', 'eighth'], options: ['دو چنگ، سیاه نقطه‌دار، دو چنگ', 'دو سفید', 'چهار سیاه'], answer: 0 },
    { time: '4/4', notes: ['dottedHalf', 'eighth', 'eighth'], options: ['سفید نقطه‌دار و دو چنگ', 'یک گرد', 'دو سیاه و یک سفید'], answer: 0 },
    { time: '4/4', notes: ['quarter', 'eighth', 'eighth', 'quarterRest', 'quarter'], options: ['سیاه، دو چنگ، سکوت سیاه، سیاه', 'دو سفید', 'چهار سیاه'], answer: 0 }
  ]
};

function NoteStaff({ noteIndex }) {
  const y = 180 - noteIndex * 10;

  return (
    <svg viewBox="0 0 320 220" className="note-staff">
      {[100, 120, 140, 160, 180].map(line => (
        <line
          key={line}
          x1="25"
          y1={line}
          x2="290"
          y2={line}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}

      <text x="42" y="158" fontSize="55" fill="currentColor">𝄞</text>

      <ellipse
        cx="175"
        cy={y}
        rx="10"
        ry="7"
        transform={`rotate(-20 175 ${y})`}
        fill="currentColor"
      />

      <line
        x1="183"
        y1={y}
        x2="183"
        y2={y - 43}
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

// نمایش تصویری الگوی ریتم
function RhythmStaff({ question }) {
  const spacing = Math.min(75, 350 / Math.max(question.notes.length, 1));
  const startX = 175;

  return (
    <svg viewBox="0 0 720 200" className="note-staff" role="img">
      {[65, 85, 105, 125, 145].map(y => (
        <line
          key={y}
          x1="20"
          y1={y}
          x2="700"
          y2={y}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}

      <text x="25" y="118" fontSize="48" fill="currentColor">𝄞</text>

      <text x="105" y="94" fontSize="23" textAnchor="middle" fill="currentColor">4</text>
      <text x="105" y="119" fontSize="23" textAnchor="middle" fill="currentColor">4</text>

      {question.notes.map((note, index) => {
        const x = startX + index * spacing;
        const isRest = note.toLowerCase().includes('rest');
        const isWhole = note === 'whole';
        const isHalf = note === 'half' || note === 'dottedHalf';
        const isDotted = note.includes('dotted');
        const isEighth = note === 'eighth';

        let restSymbol = '𝄽';

        if (note === 'halfRest') restSymbol = '𝄻';
        if (note === 'eighthRest') restSymbol = '𝄾';

        return (
          <g key={index}>
            {isRest ? (
              <text
                x={x}
                y="116"
                textAnchor="middle"
                fontSize="34"
                fill="currentColor"
              >
                {restSymbol}
              </text>
            ) : (
              <>
                <ellipse
                  cx={x}
                  cy="105"
                  rx="10"
                  ry="7"
                  transform={`rotate(-20 ${x} 105)`}
                  fill={isWhole || isHalf ? 'none' : 'currentColor'}
                  stroke="currentColor"
                  strokeWidth="2"
                />

                {!isWhole && (
                  <line
                    x1={x + 8}
                    y1="105"
                    x2={x + 8}
                    y2="48"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                )}

                {isEighth && (
                  <path
                    d={`M${x + 8} 48 Q${x + 30} 57 ${x + 18} 75`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                )}

                {isDotted && (
                  <circle
                    cx={x + 17}
                    cy="105"
                    r="3"
                    fill="currentColor"
                  />
                )}
              </>
            )}
          </g>
        );
      })}

      <line
        x1="700"
        y1="65"
        x2="700"
        y2="145"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function convertResult(row) {
  return {
    id: row.$id,
    studentId: row.studentId,
    student: row.studentName || 'هنرجو',
    exam: row.examType,
    score: Number(row.score || 0) / 5,
    correct: Number(row.correctAnswers || 0),
    total: Number(row.totalQuestions || 0),
    durationSeconds: Number(row.durationSeconds || 0),
    date: row.$createdAt
      ? new Date(row.$createdAt).toLocaleDateString('fa-IR')
      : ''
  };
}

export default function App() {
  const [role, setRole] = useState('student');
  const [page, setPage] = useState('login');
  const [section, setSection] = useState('home');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [students, setStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zand_students')) || [];
    } catch {
      return [];
    }
  });

  const [examResults, setExamResults] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentPassword, setNewStudentPassword] = useState('');

  const [reportStudent, setReportStudent] = useState('همه هنرجویان');

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSavingResult, setIsSavingResult] = useState(false);
  const [isLoadingResults, setIsLoadingResults] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [examStatus, setExamStatus] = useState('intro');
  const [examStartedAt, setExamStartedAt] = useState(null);

  // آزمون انتخاب‌شده
  const [activeExam, setActiveExam] = useState('note');

  useEffect(() => {
    localStorage.setItem('zand_students', JSON.stringify(students));
  }, [students]);

  // دریافت نتایج از Appwrite برای پنل مدرس
  async function loadTeacherResults() {
    try {
      setIsLoadingResults(true);

      const response = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: RESULTS_TABLE_ID
      });

      const results = (response.rows || []).map(convertResult);
      setExamResults(results);

    } catch (error) {
      console.error('Load results error:', error);
      alert('دریافت گزارش‌ها انجام نشد. دسترسی جدول results را بررسی کنید.');
    } finally {
      setIsLoadingResults(false);
    }
  }

  // ورود هنرجو و مدرس
  async function login(e) {
    e.preventDefault();

    if (isLoggingIn) return;

    if (!username.trim() || !password) {
      alert('لطفاً ایمیل و رمز عبور خود را وارد کنید.');
      return;
    }

    try {
      setIsLoggingIn(true);

      await appwriteLogin(username.trim(), password);

      const user = await getCurrentUser();
      setCurrentUser(user);

      if (role === 'teacher') {
        const teacherAccess = await isTeacher();

        if (!teacherAccess) {
          await appwriteLogout();
          setCurrentUser(null);
          alert('این حساب دسترسی مدرس ندارد.');
          return;
        }

        setPage('teacher');
        setSection('home');

        await loadTeacherResults();

      } else {
        setUsername(user?.name || username.trim());
        setPage('student');
      }

    } catch (error) {
  console.error('Login error:', error);

  alert(
    'خطای ورود:\n' +
    (error.message || 'خطای نامشخص') +
    '\nکد خطا: ' +
    (error.code || 'نامشخص')
  );
}
  }

  // ثبت‌نام هنرجو
  async function addStudent(e) {
    e.preventDefault();

    const fullName = newStudentName.trim();
    const email = newStudentEmail.trim().toLowerCase();
    const studentPassword = newStudentPassword;

    if (!fullName || !email || !studentPassword) {
      alert('لطفاً تمام اطلاعات هنرجو را وارد کنید.');
      return;
    }

    if (studentPassword.length < 8) {
      alert('رمز عبور باید حداقل ۸ کاراکتر داشته باشد.');
      return;
    }

    try {
      setIsRegistering(true);

      const result = await registerStudent(
        email,
        studentPassword,
        fullName
      );

      if (!result.success) {
        throw new Error(result.message || 'ثبت هنرجو انجام نشد.');
      }

      setStudents(previous => {
        const alreadyExists = previous.some(
          student =>
            student.toLocaleLowerCase('fa') ===
            fullName.toLocaleLowerCase('fa')
        );

        return alreadyExists ? previous : [...previous, fullName];
      });

      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentPassword('');

      alert('حساب هنرجو با موفقیت ساخته شد.');

    } catch (error) {
      console.error('Register student error:', error);
      alert(error.message || 'ثبت هنرجو انجام نشد.');
    } finally {
      setIsRegistering(false);
    }
  }

  // خروج از حساب
  async function logout() {
    try {
      await appwriteLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    setCurrentUser(null);
    setPage('login');
    setSection('home');
    setExamStatus('intro');
    setUsername('');
    setPassword('');
    setExamResults([]);
  }

  // شروع آزمون انتخاب‌شده
  function startExam(type = 'note') {
    setActiveExam(type);

    if (type === 'note') {
      setQuestions(makeQuestions());
    } else {
      setQuestions(
        rhythmQuestions[type].map(question => ({ ...question }))
      );
    }

    setQuestionNumber(0);
    setScore(0);
    setSelectedAnswer(null);
    setExamStartedAt(Date.now());
    setExamStatus('playing');
    setPage('exam');
  }

  // انتخاب پاسخ
  function selectAnswer(answer) {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);

    const currentQuestion = questions[questionNumber];

    const correctAnswer = activeExam === 'note'
      ? noteNames[currentQuestion]
      : currentQuestion.answer;

    if (answer === correctAnswer) {
      setScore(previous => previous + 1);
    }
  }

  // ثبت نتیجه آزمون در Appwrite
  async function nextQuestion() {
    if (isSavingResult) return;

    if (questionNumber !== 9) {
      setQuestionNumber(previous => previous + 1);
      setSelectedAnswer(null);
      return;
    }

    try {
      setIsSavingResult(true);

      const user = await getCurrentUser();

      if (!user?.$id) {
        throw new Error('حساب هنرجو شناسایی نشد. دوباره وارد شوید.');
      }

      const durationSeconds = examStartedAt
        ? Math.min(
            86400,
            Math.max(0, Math.floor((Date.now() - examStartedAt) / 1000))
          )
        : 0;

      const examNames = {
        note: 'آزمون نت‌خوانی',
        simple: 'ریتم‌شناسی ساده',
        hard: 'ریتم‌شناسی سخت'
      };

      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: RESULTS_TABLE_ID,
        rowId: ID.unique(),

        data: {
          studentId: user.$id,
          studentName: user.name || username || 'هنرجو',
          examType: examNames[activeExam],
          score: score * 10,
          totalQuestions: 10,
          correctAnswers: score,
          durationSeconds
        },

        // فقط خود هنرجو مجوز خواندن ردیف خودش را دارد.
        // دسترسی مدرس از طریق مجوز Read در سطح جدول تأمین می‌شود.
        permissions: [
          Permission.read(Role.user(user.$id))
        ]
      });

      setExamStatus('result');

    } catch (error) {
      console.error('Save exam result error:', error);

      alert(
        error.message ||
        'ثبت نتیجه انجام نشد. دسترسی Create جدول results و تنظیمات RLS را بررسی کنید.'
      );
    } finally {
      setIsSavingResult(false);
    }
  }

  // عنوان آزمون انتخاب‌شده
  const examTitles = {
    note: 'آزمون نت‌خوانی',
    simple: 'ریتم‌شناسی ساده',
    hard: 'ریتم‌شناسی سخت'
  };

  // صفحه آزمون
  if (page === 'exam') {
    const currentQuestion = questions[questionNumber];

    const correctAnswer = activeExam === 'note'
      ? noteNames[currentQuestion]
      : currentQuestion?.answer;

    const options = activeExam === 'note'
      ? answerOptions
      : currentQuestion?.options || [];

    return (
      <main className="academy">
        <nav className="navbar">
          <div className="brand">
            <div className="brand-icon">زند</div>
            <div>
              <h2>ZAND ACADEMY</h2>
              <span>{examTitles[activeExam]}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={() => {
              setPage(role === 'teacher' ? 'teacher' : 'student');
              setExamStatus('intro');
            }}
          >
            بازگشت
          </button>
        </nav>

        <section className="note-exam">

          {examStatus === 'intro' && (
            <div className="note-exam-card">
              <span className="eyebrow">MUSIC EXAM</span>
              <h1>{examTitles[activeExam]}</h1>

              <p>
                {activeExam === 'note'
                  ? 'در این آزمون باید نام نت‌های نمایش داده‌شده روی خطوط حامل را تشخیص دهید.'
                  : 'در این آزمون الگوی ریتمیک را بررسی کنید و پاسخ درست را انتخاب کنید.'}
              </p>

              <div className="exam-info">
                <span>۱۰ سؤال</span>
                <span>{activeExam === 'note' ? 'کلید سل' : 'میزان ۴/۴'}</span>
                <span>نمره از ۲۰</span>
              </div>

              <button
                className="login-button"
                onClick={() => startExam(activeExam)}
              >
                شروع آزمون
              </button>
            </div>
          )}

          {examStatus === 'playing' && questions.length > 0 && (
            <div className="note-exam-card">
              <span className="eyebrow">
                QUESTION {questionNumber + 1} / 10
              </span>

              <h1>
                {activeExam === 'note'
                  ? 'نام این نت چیست؟'
                  : 'کدام گزینه الگوی ریتم را درست توصیف می‌کند؟'}
              </h1>

              <div className="exam-progress">
                <div style={{ width: `${(questionNumber + 1) * 10}%` }} />
              </div>

              <div className="staff-container">
                {activeExam === 'note'
                  ? <NoteStaff noteIndex={currentQuestion} />
                  : <RhythmStaff question={currentQuestion} />}
              </div>

              <div className="answer-grid">
                {options.map((answer, index) => {
                  const answerValue = activeExam === 'note' ? answer : index;
                  const isCorrectOption = activeExam === 'note'
                    ? answer === correctAnswer
                    : index === correctAnswer;

                  const isSelected = selectedAnswer === answerValue;

                  let buttonClass = 'answer-button';

                  if (selectedAnswer !== null && isCorrectOption) {
                    buttonClass = 'answer-button correct';
                  } else if (isSelected && !isCorrectOption) {
                    buttonClass = 'answer-button wrong';
                  }

                  return (
                    <button
                      key={index}
                      className={buttonClass}
                      onClick={() => selectAnswer(answerValue)}
                      disabled={selectedAnswer !== null}
                    >
                      {answer}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div className="answer-feedback">
                  {selectedAnswer === correctAnswer
                    ? 'آفرین! پاسخ درست است.'
                    : activeExam === 'note'
                      ? `پاسخ صحیح: ${correctAnswer}`
                      : `پاسخ صحیح: ${options[correctAnswer]}`}
                </div>
              )}

              {selectedAnswer !== null && (
                <button
                  className="login-button next-question"
                  onClick={nextQuestion}
                  disabled={isSavingResult}
                >
                  {isSavingResult
                    ? 'در حال ذخیره نتیجه...'
                    : questionNumber === 9
                      ? 'ثبت و مشاهده نتیجه'
                      : 'سؤال بعدی'}
                </button>
              )}
            </div>
          )}

          {examStatus === 'result' && (
            <div className="note-exam-card result-card">
              <span className="eyebrow">EXAM COMPLETED</span>
              <h1>آزمون به پایان رسید!</h1>

              <div className="result-score">
                {score * 2} <span>از ۲۰</span>
              </div>

              <p>تعداد پاسخ‌های صحیح: {score} از ۱۰</p>
              <p>تعداد پاسخ‌های نادرست: {10 - score} از ۱۰</p>
              <p>نتیجه با موفقیت در سامانه ثبت شد.</p>

              <button
                className="login-button"
                onClick={() => startExam(activeExam)}
              >
                آزمون مجدد
              </button>

              <button
                className="exam-link"
                onClick={() => {
                  setPage('student');
                  setExamStatus('intro');
                }}
              >
                بازگشت به صفحه اصلی
              </button>
            </div>
          )}
        </section>

        <footer>
          <div>ZAND ACADEMY</div>
          <p>© تمامی حقوق متعلق به آکادمی زند است.</p>
        </footer>
      </main>
    );
  }

  // پنل مدرس
  if (page === 'teacher') {
    return (
      <main className="academy dashboard">
        <nav className="navbar">
          <div className="brand">
            <div className="brand-icon">زند</div>
            <div>
              <h2>ZAND ACADEMY</h2>
              <span>پنل مدیریت مدرس</span>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            خروج
          </button>
        </nav>

        <section className="dashboard-welcome">
          <span className="eyebrow">TEACHER PANEL</span>
          <h1>خوش آمدید، مدرس عزیز</h1>
          <p>مدیریت هنرجویان و آزمون‌های آکادمی زند</p>
        </section>

        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <button
              className={section === 'home' ? 'selected' : ''}
              onClick={() => setSection('home')}
            >
              ⌂　داشبورد
            </button>

            <button
              className={section === 'students' ? 'selected' : ''}
              onClick={() => setSection('students')}
            >
              ♙　هنرجویان
            </button>

            <button
              className={section === 'exams' ? 'selected' : ''}
              onClick={() => setSection('exams')}
            >
              ♫　آزمون‌ها
            </button>

            <button
              className={section === 'reports' ? 'selected' : ''}
              onClick={() => {
                setSection('reports');
                loadTeacherResults();
              }}
            >
              ▥　گزارش پیشرفت
            </button>
          </aside>

          <style>{`
            .teacher-exam-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:22px 0}
            .teacher-exam-card{display:flex;align-items:center;gap:13px;min-width:0;padding:18px;border:1px solid rgba(201,163,91,.28);border-radius:18px;background:linear-gradient(145deg,rgba(255,255,255,.07),rgba(255,255,255,.025));box-shadow:0 10px 28px rgba(0,0,0,.12)}
            .teacher-exam-icon{display:grid;place-items:center;flex:0 0 46px;height:46px;border-radius:14px;background:rgba(201,163,91,.15);color:#e5c27e;font-size:27px}
            .teacher-exam-copy{display:flex;flex:1;flex-direction:column;gap:5px;min-width:0}
            .teacher-exam-copy strong{color:var(--text-primary,#f7f1e7);font-size:15px}
            .teacher-exam-copy span{color:var(--text-muted,#b9b1a4);font-size:12px;line-height:1.8}
            .exam-status-ready,.exam-status-soon{white-space:nowrap;border-radius:30px;padding:5px 10px;font-size:11px}
            .exam-status-ready{color:#b8e3c2;background:rgba(74,160,103,.16)}
            .exam-status-soon{color:#d5c9b3;background:rgba(255,255,255,.08)}
            .is-upcoming{opacity:.72}
            .teacher-exam-note{display:flex;align-items:flex-start;gap:10px;padding:15px 17px;border-radius:15px;background:rgba(201,163,91,.09);border:1px solid rgba(201,163,91,.2);color:var(--text-muted,#d0c6b6)}
            .teacher-exam-note>span{color:#dfbb76;font-size:18px}
            .teacher-exam-note p{margin:0;font-size:13px;line-height:2}
            .polished-student-filter{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;margin:22px 0;padding:16px 18px;border:1px solid rgba(201,163,91,.25);border-radius:18px;background:linear-gradient(135deg,rgba(201,163,91,.10),rgba(255,255,255,.035))}
            .filter-heading{display:flex;align-items:center;gap:12px}
            .filter-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:rgba(201,163,91,.18);color:#e5c27e;font-size:23px}
            .filter-heading>div{display:flex;flex-direction:column;gap:4px}
            .filter-heading label{color:var(--text-primary,#f7f1e7);font-weight:700;font-size:14px}
            .filter-heading small{color:var(--text-muted,#b9b1a4);font-size:11px}
            .student-select-wrap{position:relative;min-width:220px;max-width:100%}
            .student-select-wrap select{appearance:none;width:100%;min-height:46px;padding:0 16px 0 42px;border:1px solid rgba(201,163,91,.45);border-radius:13px;background:#17263a;color:#f8f2e7;font:inherit;font-size:13px;outline:none;cursor:pointer}
            .student-select-wrap select option{background:#17263a;color:#f8f2e7}
            .select-chevron{position:absolute;left:15px;top:50%;transform:translateY(-55%);color:#e5c27e;font-size:20px;pointer-events:none}
            .register-student-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%}
            .register-student-fields input{min-width:0;width:100%;box-sizing:border-box}
            @media(max-width:700px){.register-student-fields{grid-template-columns:1fr}}
            @media(max-width:600px){.polished-student-filter{align-items:stretch}.student-select-wrap{width:100%;min-width:0}.teacher-exam-card{padding:14px}}
          `}</style>

          <section className="dashboard-content">
            {section === 'home' && (
              <>
                <h2>نمای کلی آکادمی</h2>

                <div className="dashboard-stats">
                  <div className="stat-card">
                    <span>تعداد هنرجویان</span>
                    <strong>{students.length}</strong>
                  </div>

                  <div className="stat-card">
                    <span>آزمون‌های انجام‌شده</span>
                    <strong>{examResults.length}</strong>
                  </div>

                  <div className="stat-card">
                    <span>گزارش‌های ثبت‌شده</span>
                    <strong>{examResults.length}</strong>
                  </div>
                </div>

                <h3>دسترسی سریع</h3>

                <div className="quick-grid">
                  <button onClick={() => setSection('students')}>＋ افزودن هنرجو</button>
                  <button onClick={() => setSection('exams')}>♫ مشاهده آزمون‌ها</button>

                  <button onClick={() => {
                    setSection('reports');
                    loadTeacherResults();
                  }}>
                    ▥ گزارش پیشرفت
                  </button>
                </div>
              </>
            )}

            {section === 'students' && (
              <>
                <h2>مدیریت هنرجویان</h2>
                <p>برای هر هنرجو یک حساب کاربری اختصاصی بسازید.</p>

                <form className="add-student-form" onSubmit={addStudent}>
                  <div className="register-student-fields">
                    <input
                      type="text"
                      value={newStudentName}
                      onChange={e => setNewStudentName(e.target.value)}
                      placeholder="نام و نام خانوادگی هنرجو"
                      required
                    />

                    <input
                      type="email"
                      value={newStudentEmail}
                      onChange={e => setNewStudentEmail(e.target.value)}
                      placeholder="ایمیل هنرجو"
                      required
                    />

                    <input
                      type="password"
                      value={newStudentPassword}
                      onChange={e => setNewStudentPassword(e.target.value)}
                      placeholder="رمز عبور (حداقل ۸ کاراکتر)"
                      minLength={8}
                      required
                    />
                  </div>

                  <button type="submit" disabled={isRegistering}>
                    {isRegistering ? 'در حال ساخت حساب...' : 'ساخت حساب هنرجو'}
                  </button>
                </form>

                <div className="student-list">
                  {students.length === 0 ? (
                    <p>هنوز هنرجویی اضافه نشده است.</p>
                  ) : students.map((student, index) => (
                    <div className="student-row" key={`${student}-${index}`}>
                      <span>{student}</span>
                      <span>ثبت‌شده</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {section === 'exams' && (
              <>
                <h2>آزمون‌های آکادمی</h2>

                <p>
                  مدرس آزمون‌ها را مدیریت می‌کند؛ هر هنرجو پس از ورود به حساب
                  خودش، آزمون را شخصاً انجام می‌دهد.
                </p>

                <div className="teacher-exam-grid">
                  <article className="teacher-exam-card">
                    <span className="teacher-exam-icon">𝄞</span>
                    <div className="teacher-exam-copy">
                      <strong>آزمون نت‌خوانی</strong>
                      <span>۱۰ سؤال · تشخیص نت‌ها روی خطوط حامل</span>
                    </div>
                    <span className="exam-status-ready">فعال</span>
                  </article>

                  <article className="teacher-exam-card">
                    <span className="teacher-exam-icon">🥁</span>
                    <div className="teacher-exam-copy">
                      <strong>ریتم‌شناسی ساده</strong>
                      <span>۱۰ سؤال · سطح مقدماتی</span>
                    </div>
                    <span className="exam-status-ready">فعال</span>
                  </article>

                  <article className="teacher-exam-card">
                    <span className="teacher-exam-icon">🎼</span>
                    <div className="teacher-exam-copy">
                      <strong>ریتم‌شناسی سخت</strong>
                      <span>۱۰ سؤال · سطح پیشرفته</span>
                    </div>
                    <span className="exam-status-ready">فعال</span>
                  </article>

                  <article className="teacher-exam-card is-upcoming">
                    <span className="teacher-exam-icon">🎵</span>
                    <div className="teacher-exam-copy">
                      <strong>دستگاه‌شناسی</strong>
                      <span>شناخت دستگاه‌ها، آوازها و گوشه‌ها</span>
                    </div>
                    <span className="exam-status-soon">به‌زودی</span>
                  </article>
                </div>

                <div className="teacher-exam-note">
                  <span>ⓘ</span>
                  <p>
                    برای ثبت دقیق نمره، هنرجو باید با حساب خودش وارد شود و
                    آزمون را از پنل هنرجو شروع کند.
                  </p>
                </div>
              </>
            )}

            {section === 'reports' && (
              <>
                <h2>گزارش پیشرفت هنرجویان</h2>

                {isLoadingResults ? (
                  <p>در حال دریافت گزارش‌ها از Appwrite...</p>
                ) : (
                  <>
                    <div className="dashboard-stats">
                      <div className="stat-card">
                        <span>تعداد آزمون‌های انجام‌شده</span>
                        <strong>{examResults.length}</strong>
                      </div>

                      <div className="stat-card">
                        <span>میانگین نمرات</span>
                        <strong>
                          {examResults.length
                            ? (
                                examResults.reduce(
                                  (sum, item) => sum + item.score,
                                  0
                                ) / examResults.length
                              ).toFixed(1)
                            : '۰'}
                        </strong>
                      </div>
                    </div>

                    <div className="report-filter polished-student-filter">
                      <div className="filter-heading">
                        <span className="filter-avatar">♙</span>
                        <div>
                          <label htmlFor="report-student">
                            فیلتر گزارش بر اساس هنرجو
                          </label>
                          <small>
                            برای دیدن کارنامه یک هنرجو، نام او را انتخاب کنید.
                          </small>
                        </div>
                      </div>

                      <div className="student-select-wrap">
                        <select
                          id="report-student"
                          value={reportStudent}
                          onChange={e => setReportStudent(e.target.value)}
                        >
                          <option value="همه هنرجویان">همه هنرجویان</option>

                          {[...new Set(
                            examResults.map(item => item.student).filter(Boolean)
                          )].map((student, index) => (
                            <option key={`${student}-${index}`} value={student}>
                              {student}
                            </option>
                          ))}
                        </select>

                        <span className="select-chevron">⌄</span>
                      </div>
                    </div>

                    {(() => {
                      const filteredResults =
                        reportStudent === 'همه هنرجویان'
                          ? examResults
                          : examResults.filter(
                              item => item.student === reportStudent
                            );

                      const average = filteredResults.length
                        ? (
                            filteredResults.reduce(
                              (sum, item) => sum + Number(item.score || 0),
                              0
                            ) / filteredResults.length
                          ).toFixed(1)
                        : '۰';

                      return (
                        <>
                          <div className="dashboard-stats report-stats">
                            <div className="stat-card">
                              <span>تعداد آزمون‌ها</span>
                              <strong>{filteredResults.length}</strong>
                            </div>

                            <div className="stat-card">
                              <span>میانگین نمره</span>
                              <strong>{average} از ۲۰</strong>
                            </div>

                            <div className="stat-card">
                              <span>بهترین نمره</span>
                              <strong>
                                {filteredResults.length
                                  ? Math.max(
                                      ...filteredResults.map(
                                        item => Number(item.score || 0)
                                      )
                                    )
                                  : '۰'} از ۲۰
                              </strong>
                            </div>
                          </div>

                          <div className="student-list">
                            {filteredResults.length === 0 ? (
                              <p>برای این هنرجو هنوز گزارشی ثبت نشده است.</p>
                            ) : [...filteredResults].reverse().map(result => (
                              <div className="student-row" key={result.id}>
                                <div>
                                  <strong>{result.student}</strong>
                                  <p>{result.exam} - {result.date}</p>
                                  <small>
                                    {result.correct} پاسخ صحیح از {result.total} سؤال
                                  </small>
                                </div>

                                <strong>{result.score} از ۲۰</strong>
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </>
                )}
              </>
            )}
          </section>
        </div>

        <footer>
          <div>ZAND ACADEMY</div>
          <p>© تمامی حقوق متعلق به آکادمی زند است.</p>
        </footer>
      </main>
    );
  }

  // پنل هنرجو
  if (page === 'student') {
    return (
      <main className="academy">
        <nav className="navbar">
          <div className="brand">
            <div className="brand-icon">زند</div>
            <div>
              <h2>ZAND ACADEMY</h2>
              <span>پنل هنرجو</span>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            خروج
          </button>
        </nav>

        <section className="note-exam">
          <div className="note-exam-card">
            <span className="eyebrow">STUDENT PANEL</span>
            <h1>خوش آمدی {username || 'هنرجو'}!</h1>

            <p>
              آزمون موردنظرت را انتخاب کن و مهارت موسیقی خودت را بسنج.
            </p>

            <div className="student-exam-buttons">
              <button
                className="login-button"
                onClick={() => startExam('note')}
              >
                شروع آزمون نت‌خوانی
              </button>

              <button
                className="login-button"
                onClick={() => startExam('simple')}
              >
                شروع ریتم‌شناسی ساده
              </button>

              <button
                className="login-button"
                onClick={() => startExam('hard')}
              >
                شروع ریتم‌شناسی سخت
              </button>
            </div>
          </div>
        </section>

        <footer>
          <div>ZAND ACADEMY</div>
          <p>© تمامی حقوق متعلق به آکادمی زند است.</p>
        </footer>
      </main>
    );
  }

  // صفحه ورود
  return (
    <main className="academy">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">زند</div>
          <div>
            <h2>ZAND ACADEMY</h2>
            <span>آکادمی تخصصی موسیقی</span>
          </div>
        </div>

        <span className="nav-label">سامانه آموزش و آزمون موسیقی</span>
      </nav>

      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">آموزش • تمرین • پیشرفت</span>

          <h1>
            مسیر یادگیری موسیقی،
            <br />
            <span>با نظم و خلاقیت</span>
          </h1>

          <p>
            به فضای اختصاصی آکادمی زند خوش آمدید. مهارت‌های موسیقی خود را
            بسنجید و مسیر پیشرفت خود را دنبال کنید.
          </p>

          <div className="hero-note">♫</div>
        </div>

        <div className="login-card">
          <div className="card-symbol">𝄞</div>
          <h2>ورود به آکادمی</h2>
          <p className="card-subtitle">نقش خود را برای ورود انتخاب کنید</p>

          <div className="role-tabs">
            <button
              className={role === 'student' ? 'active' : ''}
              onClick={() => {
                setRole('student');
                setUsername('');
                setPassword('');
              }}
              type="button"
            >
              هنرجو
            </button>

            <button
              className={role === 'teacher' ? 'active' : ''}
              onClick={() => {
                setRole('teacher');
                setUsername('');
                setPassword('');
              }}
              type="button"
            >
              مدرس
            </button>
          </div>

          <form onSubmit={login}>
            <label>
              {role === 'teacher' ? 'ایمیل مدرس' : 'ایمیل هنرجو'}
            </label>

            <input
              type="email"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="ایمیل حساب کاربری را وارد کنید"
              required
            />

            <label>رمز عبور</label>

            <input
              className="login-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="رمز عبور خود را وارد کنید"
              required
            />

            <button
              className="login-button"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? 'در حال بررسی...' : 'ورود به حساب کاربری'}
              <span>←</span>
            </button>
          </form>

          <div className="security">
            ✦ فضای اختصاصی اعضای آکادمی زند
          </div>
        </div>
      </section>

      <section className="exam-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LEARNING CENTER</span>
            <h2>بخش‌های آکادمی</h2>
            <p>مهارت‌های موسیقی خود را توسعه دهید.</p>
          </div>
        </div>

        <div className="exam-grid">
          {exams.map(exam => (
            <article className="exam-card" key={exam.title}>
              <div className={`exam-icon ${exam.color}`}>
                {exam.icon}
              </div>

              <span className="exam-tag">{exam.tag}</span>
              <h3>{exam.title}</h3>
              <p>{exam.description}</p>

              <button
                className="exam-link"
                onClick={() => alert('ابتدا وارد حساب کاربری شوید.')}
              >
                ورود به بخش <span>←</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <footer>
        <div>ZAND ACADEMY</div>
        <p>© تمامی حقوق متعلق به آکادمی زند است.</p>
      </footer>
    </main>
  );
}
