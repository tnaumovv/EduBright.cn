const universities = [
  { id: 'zjut', name: 'Zhejiang University of Technology' },
  { id: 'zufe', name: 'Zhejiang University of Finance and Economics' },
  { id: 'cuz', name: 'Communication University of Zhejiang' },
  { id: 'hznu', name: 'Hangzhou Normal University' },
  { id: 'zstu', name: 'Zhejiang Sci-Tech University' },
  { id: 'sdju', name: 'Shanghai Dianji University' },
]

export default function Universities() {
  return (
    <section className="landing-university-band" aria-labelledby="university-band-title">
      <div className="container landing-university-layout">
        <div className="landing-university-intro">
          <h2 id="university-band-title">Университеты Китая</h2>
          <p>Примеры вузов, которые можно рассмотреть при поступлении.</p>
        </div>
        <ul className="landing-university-list">
          {universities.map((university) => (
            <li className={`landing-university-logo landing-university-logo--${university.id}`} key={university.id}>
              <img src={`/assets/universities/${university.id}.png`} alt="" width="240" height="80" loading="lazy" />
              <span lang="en">{university.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
