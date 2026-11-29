import photos from '../../data/cities.json'
import Reveal from '../ui/Reveal'

export default function ChinaGallery() {
  return (
    <section className="screen-section landing-china-gallery" id="china" aria-labelledby="china-title">
      <div className="container">
        <Reveal className="landing-section-heading landing-section-heading--split">
          <h2 id="china-title">Китай за пределами кампуса</h2>
          <p>Шумные мегаполисы, парки и тихие улицы. У каждого города свой ритм студенческой жизни.</p>
        </Reveal>
        <ul className="landing-city-strip">
          {photos.map((photo) => (
            <li key={photo.id}>
              <figure className="landing-city-card">
                <img
                  src={photo.image}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: photo.position }}
                />
                <figcaption className="landing-city-caption">
                  <span>{photo.name}</span>
                  <small lang="zh">{photo.han}</small>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
