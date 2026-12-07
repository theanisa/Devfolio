import { Link } from 'react-router-dom';

const highlights = [
  { icon: '⌘', title: 'Show what you build', text: 'Bring your projects, skills, and experience together in a profile that feels like you.' },
  { icon: '◎', title: 'Find your people', text: 'Meet developers with different strengths, fresh ideas, and the skills your next project needs.' },
  { icon: '↗', title: 'Make your next move', text: 'Share what you are working on and open the door to new opportunities.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR WORK. YOUR NEXT CHAPTER.</span>
          <h1>Build your corner<br />of the <span>internet.</span></h1>
          <p className="hero-lede">A home for the things you make and the people you make them with. Put your work out there, find your next collaborator, and see where it takes you.</p>
          <div className="hero-actions">
            <Link className="landing-button primary" to="/register">Create your profile <span aria-hidden="true">→</span></Link>
            <Link className="landing-button text-button" to="/developers">Explore developers <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="hero-note"><span className="note-avatars" aria-hidden="true"><i>J</i><i>M</i><i>A</i></span><span>Good things happen when builders find each other.</span></div>
        </div>
        <div className="hero-art" aria-label="A preview of a developer portfolio profile">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="profile-preview">
            <div className="preview-top"><span className="preview-mark">d.</span><span className="preview-menu">•••</span></div>
            <div className="preview-avatar">S<span>✦</span></div>
            <div className="preview-name">Sam Rivera</div>
            <div className="preview-role">Product-minded developer</div>
            <div className="preview-location">⌖ &nbsp;Brooklyn, NY&nbsp; · &nbsp;Available for work</div>
            <div className="preview-rule" />
            <div className="preview-label">RECENT PROJECT</div>
            <div className="preview-project"><div className="project-symbol">✳</div><div><strong>Good Things</strong><small>A little more joy, every day.</small></div><span className="project-arrow">↗</span></div>
            <div className="preview-tags"><span>React</span><span>TypeScript</span><span>Design systems</span></div>
            <div className="preview-footer"><span><b /> Open to collaboration</span><span>↗</span></div>
          </div>
          <div className="floating-note note-project"><span className="note-icon">✳</span><span><b>Made with care</b><small>Ideas deserve to be seen.</small></span></div>
          <div className="floating-note note-match"><span className="match-icon">✦</span><span><b>Your next collab</b><small>might be one hello away.</small></span></div>
          <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span>
        </div>
      </section>

      <section className="landing-intro" id="about">
        <div><span className="eyebrow">A LITTLE SPACE TO GROW</span><h2>Your work has a story.<br />Give it a place to live.</h2></div>
        <p>DevFolio brings your portfolio and your community into one thoughtful space. Build a profile that grows with you, share what you are making, and find people who get it.</p>
      </section>

      <section className="landing-highlights">
        {highlights.map((item, i) => <article className="highlight-card" key={item.title}><div className={`highlight-icon icon-${i}`}>{item.icon}</div><span className="highlight-number">0{i + 1}</span><h3>{item.title}</h3><p>{item.text}</p><span className="highlight-line" /></article>)}
      </section>

      <section className="landing-bottom">
        <div><span className="eyebrow">START WHERE YOU ARE</span><h2>Make room for<br />what comes next.</h2></div>
        <Link className="landing-button light-button" to="/register">Join the community <span aria-hidden="true">→</span></Link>
        <span className="bottom-decoration" aria-hidden="true">✳</span>
      </section>
      <footer className="landing-footer"><Link to="/" className="footer-brand">devfolio<span>.</span></Link><span>A place for people who make things.</span><Link to="/developers">Find your people ↗</Link></footer>
    </div>
  );
}
