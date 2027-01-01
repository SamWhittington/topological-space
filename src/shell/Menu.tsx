/** The way from one exhibit to another. */
import { chapter, EXHIBITS } from '../exhibits';
import styles from './shell.module.css';

const HALLS = [...new Set(EXHIBITS.map((e) => e.hall))];

export const Menu = ({ open }: { open: string }) => (
  <>
    <button className={styles.more} popoverTarget="exhibits">
      All exhibits
    </button>
    <nav id="exhibits" popover="auto" className={styles.menu} aria-label="All exhibits">
      {HALLS.map((hall) => (
        <section key={hall}>
          <h2>{hall}</h2>
          {EXHIBITS.filter((e) => e.hall === hall).map(({ id, title }) => (
            <a
              key={id}
              href={`#/${id}`}
              aria-current={id === open ? 'page' : undefined}
              onClick={(e) => e.currentTarget.closest('nav')!.hidePopover()}
            >
              {chapter(id) ? `${chapter(id)}. ${title}` : title}
            </a>
          ))}
        </section>
      ))}
    </nav>
  </>
);
