import { useState } from "react";
import Header from "./Header";
import "./Settings.css";
import "./Details.css";
import "./Buddy.css";

const CONTACTS = ["Maya", "Alex", "Jordan"];

export default function BuddySystem({ buddy, onShare, onAccept, onInvite, onCancel, onBack, backLabel }) {
  const [selected, setSelected] = useState(null);
  const [addressBookName, setAddressBookName] = useState("");
  const [pickerMessage, setPickerMessage] = useState("");
  const { contact, connections, pending, share } = buddy;
  const isConnected = (name) => connections.some((entry) => entry.name === name);
  const availableContacts = CONTACTS.filter((name) => !isConnected(name));
  const canPickContact = typeof navigator.contacts?.select === "function";

  async function pickContact() {
    setPickerMessage("");
    try {
      const [entry] = await navigator.contacts.select(["name"], { multiple: false });
      if (!entry) return;
      const name = entry.name?.[0]?.trim();
      if (!name || isConnected(name)) {
        setPickerMessage(name ? `${name} is already in Connected buddies` : "This contact has no name");
        return;
      }
      setAddressBookName(name);
      setSelected({ name, fromContacts: true });
    } catch (error) {
      if (error.name !== "AbortError") setPickerMessage("Couldn’t open contacts. You can use the demo list below");
    }
  }

  return (
    <>
      <Header backLabel={backLabel} onBack={onBack} />
      <h1>{contact ? "Invite a friend" : "Invite a buddy"}</h1>
      <p className="wd-intro">{contact
        ? `${contact} stays connected until your new buddy accepts`
        : "Work towards your goals with one friend"}</p>
      {contact && <p className="hint buddy-transfer-note">Goal sharing starts off with your new buddy</p>}

      {pending ? (
        <div className="sent">
          <b role="status">Invitation sent to {pending}</b>
          <p>Waiting for {pending} to accept</p>
          <button className="cancel" onClick={onCancel}>Cancel invitation</button>
        </div>
      ) : (
        <>
          <section className="buddy-address-book">
            {canPickContact ? (
              <button className="pc-row" onClick={pickContact}>
                <strong>Choose from contacts</strong><span className="chev" aria-hidden="true">›</span>
              </button>
            ) : (
              <p className="hint">This browser doesn’t support picking device contacts. Choose a demo contact below</p>
            )}
            {pickerMessage && <p className="hint" role="status">{pickerMessage}</p>}
            {addressBookName && (
              <label className="buddy-contact">
                <span className="buddy-avatar" aria-hidden="true">{addressBookName[0]}</span>
                <strong>{addressBookName}<small>From device contacts</small></strong>
                <input type="radio" name="buddy-contact" checked={selected?.fromContacts === true}
                       onChange={() => setSelected({ name: addressBookName, fromContacts: true })} />
              </label>
            )}
          </section>
          {availableContacts.length ? <fieldset className="buddy-contacts">
            <legend>Demo contacts</legend>
            {availableContacts.map((name) => (
              <label className="buddy-contact" key={name}>
                <span className="buddy-avatar" aria-hidden="true">{name[0]}</span>
                <strong>{name}</strong>
                <input type="radio" name="buddy-contact"
                       checked={selected?.name === name && !selected.fromContacts}
                       onChange={() => setSelected({ name, fromContacts: false })} />
              </label>
            ))}
          </fieldset> : <p className="hint">All demo contacts are already connected</p>}
        </>
      )}

      {!contact && (
        <>
          <label className="work-toggle buddy-share">
            <span>Share days I met my goal</span>
            <input type="checkbox" role="switch" checked={share}
                   onChange={(event) => onShare(event.target.checked)} />
            <span className="work-switch" aria-hidden="true" />
          </label>
          <p className="hint">Your app activity stays private</p>
        </>
      )}

      {pending ? (
        <button className="dashed" onClick={onAccept}>Simulate {pending} accepting (tester)</button>
      ) : (
        <>
          <button className="cta-save" disabled={!selected}
                  onClick={() => onInvite(selected.name, selected.fromContacts)}>
            {selected ? `Invite ${selected.name}` : "Send invitation"}
          </button>
          <p className="hint">Invitations are simulated in this prototype</p>
        </>
      )}
    </>
  );
}
