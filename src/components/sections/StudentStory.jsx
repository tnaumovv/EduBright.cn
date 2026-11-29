import Reveal from '../ui/Reveal'

const students = [
  {
    name: 'Садвакасов Дамир',
    designation: '18 лет · Поступил на Foundation Year',
    src: '/assets/damir-sadvakasov.jpeg',
    imageAlt: 'Дамир Садвакасов с письмом о зачислении в Zhejiang Gongshang University',
    imageWidth: 940,
    imageHeight: 1600,
    university: 'Zhejiang Gongshang University',
    universityLogoUrl: '/assets/universities/zjgsu.png',
    universityLogoWidth: 300,
    universityLogoHeight: 77,
  },
  {
    name: 'Шалнева Наталья',
    designation: 'Поступила в университет',
    src: '/assets/natalia-zufe.jpg',
    imageAlt: 'Шалнева Наталья с письмом о зачислении в Zhejiang University of Finance and Economics',
    imageWidth: 608,
    imageHeight: 1080,
    university: 'Zhejiang University of Finance and Economics',
    universityLogoUrl: '/assets/universities/zufe.png',
    universityLogoWidth: 282,
    universityLogoHeight: 55,
  },
]

export default function StudentStory() {
  return (
    <section className="screen-section landing-student-story" id="student-story" aria-labelledby="student-story-title">
      <div className="container">
        <Reveal className="landing-section-heading landing-section-heading--split">
          <h2 id="student-story-title">Истории наших студентов</h2>
          <p>Куда поступили студенты EduBright и с какой программы началась их учёба.</p>
        </Reveal>
        <div className="landing-student-grid">
          {students.map((student) => (
            <article className="landing-student-card" key={student.name}>
              <img
                className="landing-student-portrait"
                src={student.src}
                alt={student.imageAlt}
                width={student.imageWidth}
                height={student.imageHeight}
                loading="lazy"
                decoding="async"
              />
              <div className="landing-student-card-copy">
                <h3>{student.name}</h3>
                <p>{student.designation}</p>
                <div className="landing-student-university">
                  <img
                    src={student.universityLogoUrl}
                    alt=""
                    width={student.universityLogoWidth}
                    height={student.universityLogoHeight}
                    loading="lazy"
                  />
                  <p lang="en">{student.university}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
