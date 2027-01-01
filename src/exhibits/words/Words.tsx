import { write } from '../../shell/address';
import { chapter, COURSE } from '..';
import { WORDS } from './glossary';
import { READING } from './reading';
import styles from './words.module.css';

/** What each chapter is good for. */
const ABOUT: Record<string, string> = {
  stencils: 'How three people share a word over three wires, and why a bit costs at least 3/2.',
  price: 'Why that is half the way round, for any group of people in the plane.',
  rules: 'What we ask of a price, and what a choice costs.',
  tables:
    'Two tables with the same rank, whoever is set against the others, though their prices differ.',
  matrices: 'Seven products instead of eight, and how prices bound the speed of every method.',
  small: 'Errors that cannot be seen, and one number that gives them away.',
  places: 'The size of a number at every prime, and one inequality for all of them.',
  roots: 'The same question for polynomials, proved to the end.',
  abc: 'Sums of numbers with high powers, and the idea of the new proof.',
};

const Chapter = ({ id }: { id: string }) => (
  <a href={write(id, {})} title={COURSE[chapter(id) - 1].title}>
    {chapter(id)}
  </a>
);

export default function Words() {
  return (
    <article className={styles.page}>
      <section>
        <h2>The course</h2>
        <p>
          You need to know what a matrix is, what its rank is, and what a logarithm is. Chapter 6
          also uses a determinant, and chapter 8 uses polynomials, their roots and their
          derivatives. Take the chapters in order: most use the ones before them.
        </p>
        <ol>
          {COURSE.filter(({ id }) => chapter(id)).map(({ id, title }) => (
            <li key={id}>
              <a href={write(id, {})}>{title}</a>
              <span>{ABOUT[id]}</span>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h2>Our words and theirs</h2>
        <p>The number leads to the chapter that shows it.</p>
        <table>
          <thead>
            <tr>
              <th>In this course</th>
              <th>In the papers</th>
              <th>What it means</th>
              <th>Chapter</th>
            </tr>
          </thead>
          <tbody>
            {WORDS.map(({ ours, theirs, means, id }) => (
              <tr key={ours}>
                <td>{ours}</td>
                <td>{theirs}</td>
                <td>{means}</td>
                <td>
                  <Chapter id={id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2>Where to read on</h2>
        {READING.map(({ title, url, parts }) => (
          <div key={title} className={styles.paper}>
            <h3>
              <a href={url} target="_blank" rel="noreferrer">
                {title}
              </a>
            </h3>
            <ul>
              {parts.map(({ where, after, what }) => (
                <li key={where}>
                  <b>{where}</b>, after chapter{after.length > 1 && 's'}{' '}
                  {after.map((id, i) => (
                    <span key={id}>
                      {i > 0 && (i === after.length - 1 ? ' and ' : ', ')}
                      <Chapter id={id} />
                    </span>
                  ))}
                  . {what}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section>
        <h2>What is left out</h2>
        <p>
          That fair prices exist at all is the hardest part of the theory, and this course only
          states it. It also leaves out the proofs for zeta functions and for periods. We know of no
          honest picture for them that a hand can move.
        </p>
        <p>
          The papers of OpenAI are preprints, written by an AI. As far as we know on 1 January 2027,
          none of them has passed a referee. Under “Mathematics” every chapter says what has been
          proved, what our own tests compute, and what rests on these preprints.
        </p>
        <p>
          <a href={write(COURSE[0].id, {})}>Back to chapter 1</a>
        </p>
      </section>
    </article>
  );
}
