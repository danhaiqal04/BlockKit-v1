import { checkCredential, credentialFor, sampleEvent, type CredentialExample } from '../certificate'
import { Fields, Finding } from './RecordDetails'

export default function CertificateInspector({example, change}: {
  example: CredentialExample, change: (value: CredentialExample) => void
}) {
  const credential = credentialFor(example)
  const result = checkCredential(credential)
  return <>
    <p>A pre-issued credential identifies the issuer, premises and activity covered. Both copies carry the same raised DEMO seal.</p>
    <label className="example-choice">Certificate example
      <select value={example} onChange={e => change(e.target.value as CredentialExample)}>
        <option value="registered">Registered example</option><option value="unauthenticated">Unauthenticated copy</option>
      </select>
    </label>
    <Finding pass={result.passed} title={result.result}>{result.reason}</Finding>
    <Fields rows={[
      ['Certificate', credential.id], ['Issuer', credential.issuer], ['Demo key', credential.issuerKey],
      ['Holder', credential.holder], ['Premises', credential.premises], ['Activity', credential.activity],
      ['Validity (UTC)', '1 Jan 2026 to 1 Jan 2027, end exclusive'], ['Example event (UTC)', sampleEvent.time],
    ]}/>
    <ul className="check-list">{result.checks.map(check =>
      <li key={check.name}><span>{check.name}</span><b>{check.pass ? 'Pass' : 'Fail'}</b></li>)}</ul>
    <p className="model-limit">The seal identifies a teaching prop. Inspection evidence is still needed to establish what happened at the premises.</p>
  </>
}
