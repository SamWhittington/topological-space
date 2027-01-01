import styles from './shell.module.css';

/** What an exhibit says of mathematics or physics. Each statement names what it rests on. */
export interface Claim {
  text: string;
  /**
   * How sure it is: `checked` is for what our own tests compute, `preprint` for what has been proved in a paper
   * that no referee has approved as yet.
   */
  status: 'theorem' | 'checked' | 'preprint' | 'observation' | 'conjecture';
  /** Where it is proved or reported. */
  source?: { cite: string; url: string };
  /** The title of the test that computes it. */
  test?: string;
}

export const Claims = ({ claims }: { claims: Claim[] }) => (
  <ul className={styles.claims}>
    {claims.map(({ text, status, source, test }) => (
      <li key={text}>
        {text}{' '}
        <small>
          <i>{status}</i>
          {source ? (
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.cite}
            </a>
          ) : (
            `by the test “${test}”`
          )}
        </small>
      </li>
    ))}
  </ul>
);
