import { LEAD, PERSON, REST } from '../content/site';
import { DEVICES, DeviceImage } from './Device';

/** Splits a word into letters so each can rise and gain weight on its own */
function Letters({ word }: { word: string }) {
  return (
    <span className="word" aria-hidden="true">
      {[...word].map((c, i) => (
        <span className="ch" key={i}>
          {c}
        </span>
      ))}
    </span>
  );
}

/** "prototype" is wrapped so the cursor can build its cube over it */
function Lead() {
  const [before, after] = LEAD.split('prototype');
  if (after === undefined) throw new Error('LEAD must contain the word "prototype"');
  return (
    <span className="l1">
      {before}
      <span className="proto">prototype</span>
      {after}
    </span>
  );
}

/** Chapter 0. The opening scene: a caret becomes the Frame, the work arrives, the name sets, the line lands. */
export function Stage() {
  const [first, last] = PERSON.name.split(' ');
  if (!first || !last) throw new Error('PERSON.name must be two words');
  return (
    <section id="prologue" className="stage" data-chapter="prologue" aria-label="Prologue">
      <div className="frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="caret" aria-hidden="true" />
      <div className="set">
        <div className="dev dev-l5">
          <div className="float">
            <DeviceImage asset={DEVICES.launch500} sizes="(max-width: 620px) 44vw, 27vw" priority />
          </div>
        </div>
        <div className="dev dev-dr">
          <div className="float">
            <DeviceImage asset={DEVICES.dataRooms} sizes="(max-width: 620px) 64vw, 36vw" priority />
          </div>
        </div>
        <div className="dev dev-ph">
          <div className="float">
            <DeviceImage asset={DEVICES.app} sizes="(max-width: 620px) 22vw, 11vw" priority />
          </div>
        </div>
        <h1 className="name">
          <span className="sr-only">{PERSON.name}</span>
          <Letters word={first} />
          <Letters word={last} />
        </h1>
        <p className="line">
          <Lead /> <span className="l2">{REST}</span>
        </p>
      </div>
    </section>
  );
}
