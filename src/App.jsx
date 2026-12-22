
import { useState, useEffect } from 'react';
import './App.css';

const exams = [
  { icon: '𝄞', title: 'آزمون نت‌خوانی', description: 'تشخیص نام نت‌ها روی خطوط حامل', color: 'gold', tag: 'آموزش نت‌ها' },
  { icon: '♩', title: 'آزمون ریتم', description: 'شناخت کشش نت‌ها و میزان‌ها', color: 'blue', tag: 'تمرین ریتم' },
  { icon: '🎵', title: 'دستگاه‌شناسی', description: 'شناخت دستگاه‌ها، آوازها و گوشه‌ها', color: 'purple', tag: 'مبانی موسیقی ایرانی' },
  { icon: '▥', title: 'گزارش پیشرفت', description: 'بررسی نمرات و روند یادگیری', color: 'green', tag: 'عملکرد هنرجو' }
];

const noteNames = ['می', 'فا', 'سل', 'لا', 'سی', 'دو', 'ر', 'می', 'فا'];
const answerOptions = ['دو', 'ر', 'می', 'فا', 'سل', 'لا', 'سی'];

function makeQuestions() {
  return Array.from({ length: 10 }, () => Math.floor(Math.random() * 9));
}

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

export default function App() {
  const [role, setRole] = useState('student');
  const [page, setPage] = useState('login');
  const [section, setSection] = useState('home');
  const [username, setUsername] = useState('');
  const [students, setStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zand_students')) || [];
    } catch {
      return [];
    }
  });

  const [examResults, setExamResults] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('zand_results')) || [];
    } catch {
      return [];
    }
  });

  const [newStudent, setNewStudent] = useState('');
  const [reportStudent, setReportStudent] = useState('همه هنرجویان');

  useEffect(() => {
    localStorage.setItem('zand_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('zand_results', JSON.stringify(examResults));
  }, [examResults]);

  const [questions, setQuestions] = useState([]);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [examStatus, setExamStatus] = useState('intro');

  function login(e) {
    e.preventDefault();
    if (role === 'student') {
      const enteredName = username.trim();
      const registeredStudent = students.find(
        student => student.toLocaleLowerCase('fa') === enteredName.toLocaleLowerCase('fa')
      );
      if (!registeredStudent) {
        alert('نام کاربری شما در فهرست هنرجویان ثبت نشده است. لطفاً نامی را وارد کنید که مدرس برای شما ثبت کرده است.');
        return;
      }
      setUsername(registeredStudent);
    }
    setPage(role === 'teacher' ? 'teacher' : 'student');
  }

  function addStudent(e) {
    e.preventDefault();
    if (!newStudent.trim()) return;
    setStudents([...students, newStudent.trim()]);
    setNewStudent('');
  }

  function logout() {
    setPage('login');
    setSection('home');
    setExamStatus('intro');
  }

  function startExam() {
    setQuestions(makeQuestions());
    setQuestionNumber(0);
    setScore(0);
    setSelectedAnswer(null);
    setExamStatus('playing');
    setPage('exam');
  }

  function selectAnswer(answer) {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);

    if (answer === noteNames[questions[questionNumber]]) {
      setScore(previous => previous + 1);
    }
  }

  function nextQuestion() {
    if (questionNumber === 9) {
      const result = {
        id: Date.now(),
        student: username.trim() || 'هنرجوی مهمان',
        exam: 'آزمون نت‌خوانی',
        score: score * 2,
        correct: score,
        total: 10,
        date: new Date().toLocaleDateString('fa-IR')
      };

      setExamResults(previous => [...previous, result]);
      setExamStatus('result');
    } else {
      setQuestionNumber(previous => previous + 1);
      setSelectedAnswer(null);
    }
  }

  if (page === 'exam') {
    const currentNote = questions[questionNumber];

    return (
      <main className="academy">
        <nav className="navbar">
          <div className="brand">
            <div className="brand-icon">زند</div>
            <div>
              <h2>ZAND ACADEMY</h2>
              <span>آزمون نت‌خوانی</span>
            </div>
          </div>
          <button className="logout-button" onClick={() => {
            setPage(role === 'teacher' ? 'teacher' : 'student');
            setExamStatus('intro');
          }}>
            بازگشت
          </button>
        </nav>

        <section className="note-exam">
          {examStatus === 'intro' && (
            <div className="note-exam-card">
              <span className="eyebrow">NOTE READING EXAM</span>
              <h1>آزمون نت‌خوانی</h1>
              <p>در این آزمون باید نام نت‌های نمایش داده‌شده روی خطوط حامل را تشخیص دهید.</p>
              <div className="exam-info">
                <span>۱۰ سؤال</span>
                <span>کلید سل</span>
                <span>نمره از ۲۰</span>
              </div>
              <button className="login-button" onClick={startExam}>
                شروع آزمون
              </button>
            </div>
          )}

          {examStatus === 'playing' && questions.length > 0 && (
            <div className="note-exam-card">
              <span className="eyebrow">QUESTION {questionNumber + 1} / 10</span>
              <h1>نام این نت چیست؟</h1>

              <div className="exam-progress">
                <div style={{ width: `${(questionNumber + 1) * 10}%` }} />
              </div>

              <div className="staff-container">
                <NoteStaff noteIndex={currentNote} />
              </div>

              <div className="answer-grid">
                {answerOptions.map(answer => (
                  <button
                    key={answer}
                    className={
                      selectedAnswer === answer
                        ? answer === noteNames[currentNote]
                          ? 'answer-button correct'
                          : 'answer-button wrong'
                        : selectedAnswer !== null && answer === noteNames[currentNote]
                          ? 'answer-button correct'
                          : 'answer-button'
                    }
                    onClick={() => selectAnswer(answer)}
                    disabled={selectedAnswer !== null}
                  >
                    {answer}
                  </button>
                ))}
              </div>

              {selectedAnswer !== null && (
                <div className="answer-feedback">
                  {selectedAnswer === noteNames[currentNote]
                    ? 'آفرین! پاسخ درست است.'
                    : `پاسخ صحیح: ${noteNames[currentNote]}`}
                </div>
              )}

              {selectedAnswer !== null && (
                <button className="login-button next-question" onClick={nextQuestion}>
                  {questionNumber === 9 ? 'مشاهده نتیجه' : 'سؤال بعدی'}
                </button>
              )}
            </div>
          )}

          {examStatus === 'result' && (
            <div className="note-exam-card result-card">
              <span className="eyebrow">EXAM COMPLETED</span>
              <h1>آزمون به پایان رسید!</h1>
              <div className="result-score">{score * 2} <span>از ۲۰</span></div>
              <p>تعداد پاسخ‌های صحیح: {score} از ۱۰</p>
              <p>تعداد پاسخ‌های نادرست: {10 - score} از ۱۰</p>
              <button className="login-button" onClick={startExam}>
                آزمون مجدد
              </button>
              <button className="exam-link" onClick={() => setPage(role === 'teacher' ? 'teacher' : 'student')}>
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
          <button className="logout-button" onClick={logout}>خروج</button>
        </nav>

        <section className="dashboard-welcome">
          <span className="eyebrow">TEACHER PANEL</span>
          <h1>خوش آمدید، مدرس عزیز</h1>
          <p>مدیریت هنرجویان و آزمون‌های آکادمی زند</p>
        </section>

        <div className="dashboard-layout">
          <aside className="dashboard-sidebar">
            <button className={section === 'home' ? 'selected' : ''} onClick={() => setSection('home')}>⌂　داشبورد</button>
            <button className={section === 'students' ? 'selected' : ''} onClick={() => setSection('students')}>♙　هنرجویان</button>
            <button className={section === 'exams' ? 'selected' : ''} onClick={() => setSection('exams')}>♫　آزمون‌ها</button>
            <button className={section === 'reports' ? 'selected' : ''} onClick={() => setSection('reports')}>▥　گزارش پیشرفت</button>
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
            .student-select-wrap select{appearance:none;width:100%;min-height:46px;padding:0 16px 0 42px;border:1px solid rgba(201,163,91,.45);border-radius:13px;background:#17263a;color:#f8f2e7;font:inherit;font-size:13px;outline:none;cursor:pointer;transition:border-color .2s,box-shadow .2s}
            .student-select-wrap select:focus{border-color:#d8b46f;box-shadow:0 0 0 3px rgba(216,180,111,.15)}
            .student-select-wrap select option{background:#17263a;color:#f8f2e7}
            .select-chevron{position:absolute;left:15px;top:50%;transform:translateY(-55%);color:#e5c27e;font-size:20px;pointer-events:none}
            @media(max-width:600px){.polished-student-filter{align-items:stretch}.student-select-wrap{width:100%;min-width:0}.teacher-exam-card{padding:14px}}
          `}</style>
          <section className="dashboard-content">
            {section === 'home' && (
              <>
                <h2>نمای کلی آکادمی</h2>
                <div className="dashboard-stats">
                  <div className="stat-card"><span>تعداد هنرجویان</span><strong>{students.length}</strong></div>
                  <div className="stat-card"><span>آزمون‌های انجام‌شده</span><strong>{examResults.length}</strong></div>
                  <div className="stat-card"><span>گزارش‌های ثبت‌شده</span><strong>{examResults.length}</strong></div>
                </div>
                <h3>دسترسی سریع</h3>
                <div className="quick-grid">
                  <button onClick={() => setSection('students')}>＋ افزودن هنرجو</button>
                  <button onClick={() => setSection('exams')}>♫ مشاهده آزمون‌ها</button>
                  <button onClick={() => setSection('reports')}>▥ گزارش پیشرفت</button>
                </div>
              </>
            )}

            {section === 'students' && (
              <>
                <h2>مدیریت هنرجویان</h2>
                <p>هنرجویان خود را به فهرست آکادمی اضافه کنید.</p>
                <form className="add-student-form" onSubmit={addStudent}>
                  <input value={newStudent} onChange={e => setNewStudent(e.target.value)} placeholder="نام هنرجو را وارد کنید" />
                  <button type="submit">افزودن هنرجو</button>
                </form>
                <div className="student-list">
                  {students.length === 0 ? <p>هنوز هنرجویی اضافه نشده است.</p> :
                    students.map((student, index) => (
                      <div className="student-row" key={index}>
                        <span>{student}</span>
                        <button onClick={() => setStudents(students.filter((_, i) => i !== index))}>حذف</button>
                      </div>
                    ))
                  }
                </div>
              </>
            )}

            {section === 'exams' && (
              <>
                <h2>آزمون‌های آکادمی</h2>
                <p>مدرس آزمون‌ها را مدیریت می‌کند؛ هر هنرجو پس از ورود به حساب خودش، آزمون را شخصاً انجام می‌دهد.</p>
                <div className="teacher-exam-grid">
                  <article className="teacher-exam-card">
                    <span className="teacher-exam-icon">𝄞</span>
                    <div className="teacher-exam-copy">
                      <strong>آزمون نت‌خوانی</strong>
                      <span>۱۰ سؤال · تشخیص نت‌ها روی خطوط حامل</span>
                    </div>
                    <span className="exam-status-ready">فعال</span>
                  </article>
                  <article className="teacher-exam-card is-upcoming">
                    <span className="teacher-exam-icon">♩</span>
                    <div className="teacher-exam-copy">
                      <strong>آزمون ریتم</strong>
                      <span>شناخت کشش نت‌ها و میزان‌ها</span>
                    </div>
                    <span className="exam-status-soon">به‌زودی</span>
                  </article>
                  <article className="teacher-exam-card is-upcoming">
                    <span className="teacher-exam-icon">♫</span>
                    <div className="teacher-exam-copy">
                      <strong>دستگاه‌شناسی</strong>
                      <span>شناخت دستگاه‌ها، آوازها و گوشه‌ها</span>
                    </div>
                    <span className="exam-status-soon">به‌زودی</span>
                  </article>
                </div>
                <div className="teacher-exam-note">
                  <span>ⓘ</span>
                  <p>برای ثبت دقیق نمره، هنرجو باید با نام کاربری خودش وارد شود و آزمون را از پنل هنرجو شروع کند. نتیجه به‌صورت خودکار در گزارش‌های مدرس ثبت می‌شود.</p>
                </div>
              </>
            )}

            {section === 'reports' && (
              <>
                <h2>گزارش پیشرفت هنرجویان</h2>

                <div className="dashboard-stats">
                  <div className="stat-card">
                    <span>تعداد آزمون‌های انجام‌شده</span>
                    <strong>{examResults.length}</strong>
                  </div>

                  <div className="stat-card">
                    <span>میانگین نمرات</span>
                    <strong>
                      {examResults.length
                        ? (examResults.reduce((sum, item) => sum + item.score, 0) / examResults.length).toFixed(1)
                        : '۰'}
                    </strong>
                  </div>
                </div>

                <div className="report-filter polished-student-filter">
                  <div className="filter-heading">
                    <span className="filter-avatar">♙</span>
                    <div>
                      <label htmlFor="report-student">فیلتر گزارش بر اساس هنرجو</label>
                      <small>برای دیدن کارنامه یک هنرجو، نام او را انتخاب کنید.</small>
                    </div>
                  </div>
                  <div className="student-select-wrap">
                    <select id="report-student" value={reportStudent} onChange={e => setReportStudent(e.target.value)}>
                      <option value="همه هنرجویان">همه هنرجویان</option>
                      {[...new Set([...students, ...examResults.map(item => item.student).filter(Boolean)])].map((student, index) => <option key={`${student}-${index}`} value={student}>{student}</option>)}
                    </select>
                    <span className="select-chevron">⌄</span>
                  </div>
                </div>

                {(() => {
                  const filteredResults = reportStudent === 'همه هنرجویان'
                    ? examResults
                    : examResults.filter(item => item.student === reportStudent);
                  const average = filteredResults.length
                    ? (filteredResults.reduce((sum, item) => sum + Number(item.score || 0), 0) / filteredResults.length).toFixed(1)
                    : '۰';
                  return (
                    <>
                      <div className="dashboard-stats report-stats">
                        <div className="stat-card"><span>تعداد آزمون‌ها</span><strong>{filteredResults.length}</strong></div>
                        <div className="stat-card"><span>میانگین نمره</span><strong>{average} از ۲۰</strong></div>
                        <div className="stat-card"><span>بهترین نمره</span><strong>{filteredResults.length ? Math.max(...filteredResults.map(item => Number(item.score || 0))) : '۰'} از ۲۰</strong></div>
                      </div>
                      <div className="student-list">
                        {filteredResults.length === 0 ? (
                          <p>برای این هنرجو هنوز گزارشی ثبت نشده است.</p>
                        ) : (
                          [...filteredResults].reverse().map(result => (
                            <div className="student-row" key={result.id}>
                              <div>
                                <strong>{result.student}</strong>
                                <p>{result.exam} - {result.date}</p>
                                <small>{result.correct} پاسخ صحیح از {result.total} سؤال</small>
                              </div>
                              <strong>{result.score} از ۲۰</strong>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  );
                })()}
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
          <button className="logout-button" onClick={logout}>خروج</button>
        </nav>

        <section className="note-exam">
          <div className="note-exam-card">
            <span className="eyebrow">STUDENT PANEL</span>
            <h1>خوش آمدی {username || 'هنرجو'}!</h1>
            <p>آزمون موردنظرت را انتخاب کن و مهارت موسیقی خودت را بسنج.</p>
            <button className="login-button" onClick={() => {
              setExamStatus('intro');
              setPage('exam');
            }}>
              شروع آزمون نت‌خوانی
            </button>
          </div>
        </section>

        <footer>
          <div>ZAND ACADEMY</div>
          <p>© تمامی حقوق متعلق به آکادمی زند است.</p>
        </footer>
      </main>
    );
  }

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
          <h1>مسیر یادگیری موسیقی،<br /><span>با نظم و خلاقیت</span></h1>
          <p>به فضای اختصاصی آکادمی زند خوش آمدید. مهارت‌های موسیقی خود را بسنجید و مسیر پیشرفت خود را دنبال کنید.</p>
          <div className="hero-note">♫</div>
        </div>

        <div className="login-card">
          <div className="card-symbol">𝄞</div>
          <h2>ورود به آکادمی</h2>
          <p className="card-subtitle">نقش خود را برای ورود انتخاب کنید</p>

          <div className="role-tabs">
            <button className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}>هنرجو</button>
            <button className={role === 'teacher' ? 'active' : ''} onClick={() => setRole('teacher')}>مدرس</button>
          </div>

          <form onSubmit={login}>
            <label>نام کاربری</label>
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="نام کاربری خود را وارد کنید" />
            <label>رمز عبور</label>
            <input type="password" placeholder="رمز عبور خود را وارد کنید" />
            <button className="login-button" type="submit">ورود به حساب کاربری <span>←</span></button>
          </form>
          <div className="security">✦ فضای اختصاصی اعضای آکادمی زند</div>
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
              <div className={`exam-icon ${exam.color}`}>{exam.icon}</div>
              <span className="exam-tag">{exam.tag}</span>
              <h3>{exam.title}</h3>
              <p>{exam.description}</p>
              <button className="exam-link" onClick={() => alert('ابتدا وارد حساب کاربری شوید.')}>ورود به بخش <span>←</span></button>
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
