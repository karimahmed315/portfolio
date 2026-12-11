import { BUILD_SCREENS, LAUNCH_DAYS, PAYMENTS_LIVE, REVIEWS, SCALE_NUMBERS } from '../../content/chapters';
import { DEVICES, DeviceImage } from '../Device';

const fmt = (n: number) => n.toLocaleString('en-GB');

/** Build: the founder's prototype on the laptop, then today's site wipes over it along the screen's perspective. */
export function BuildScene() {
  return (
    <figure className="sc sc-build" data-scene="build">
      <div className="twin">
        <DeviceImage asset={DEVICES.dataRoomsPrototype} sizes="(max-width: 860px) 92vw, 52vw" hidden />
        <DeviceImage asset={DEVICES.dataRooms} sizes="(max-width: 860px) 92vw, 52vw" className="after" />
        <svg className="scan" viewBox="0 0 1400 1395" aria-hidden="true" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="0" y2="0" />
        </svg>
      </div>
      <figcaption className="dates">
        <span className="d-before">
          <b>{BUILD_SCREENS.before.date}:</b> {BUILD_SCREENS.before.label.toLowerCase()}
        </span>
        <span className="d-after">
          <b>{BUILD_SCREENS.after.date}:</b> {BUILD_SCREENS.after.label.toLowerCase()}
        </span>
      </figcaption>
    </figure>
  );
}

/** Ship: the App Store listing on the phone, beside the three review rounds. */
export function ShipScene() {
  return (
    <figure className="sc sc-ship" data-scene="ship">
      <div className="phone">
        <DeviceImage asset={DEVICES.app} sizes="(max-width: 860px) 46vw, 20vw" />
      </div>
      <ol className="reviews" aria-label="App Store review">
        {REVIEWS.map((r, i) => (
          <li key={r.label} className={i === REVIEWS.length - 1 ? 'ok lit' : 'lit'}>
            <span className="node" aria-hidden="true" />
            <span className="rv-l">{r.label}:</span>
            <span className="rv-r">{r.result}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** Launch: Launch500 on the laptop, a ruler of days from first commit to live payments. */
export function LaunchScene() {
  return (
    <figure className="sc sc-launch" data-scene="launch">
      <div className="lap">
        <DeviceImage asset={DEVICES.launch500} sizes="(max-width: 860px) 92vw, 50vw" />
        <div className="toast" role="note">
          <b>Payments live</b>
          <span>{PAYMENTS_LIVE}</span>
        </div>
      </div>
      <div className="days">
        <div className="ruler" aria-hidden="true">
          {Array.from({ length: LAUNCH_DAYS + 1 }, (_, d) => (
            <i key={d} className={d === LAUNCH_DAYS ? 'lit new' : 'lit'} />
          ))}
        </div>
        <p className="day-label">
          <span>First commit</span>
          <span>
            Day <span className="cnt">{LAUNCH_DAYS}</span>: payments live
          </span>
        </p>
      </div>
    </figure>
  );
}

/** Scale: a storm of billed requests, the cause found, then what is left after the fix. */
export function ScaleScene() {
  return (
    <figure className="sc sc-scale" data-scene="scale">
      <div className="storm-box">
        <canvas className="storm" aria-hidden="true" />
        <i className="sframe" aria-hidden="true">
          <b />
          <b />
          <b />
          <b />
        </i>
      </div>
      <div className="readout">
        <p className="count">
          <span className="cnt">{fmt(SCALE_NUMBERS.after)}</span>
        </p>
        <p className="unit">
          billed requests {SCALE_NUMBERS.window}, down from {fmt(SCALE_NUMBERS.before)}
        </p>
        <p className="cause">
          <b>Cause:</b> the framework was pre-loading every linked page in the background.
        </p>
        <p className="cut">
          <b>{SCALE_NUMBERS.cut} fewer,</b> and a test keeps it that way.
        </p>
      </div>
    </figure>
  );
}
