import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy & Data Policy',
  description:
    'AIS-to-AR by Cyclebyte collects zero personal data, uses zero cookies or analytics, and runs 100% synthetic maritime telemetry in your browser.',
};

export default function PrivacyPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Zero tracking. Zero data collected.</h1>
          <p className="lead">
            Like everything I build under Cyclebyte, this portfolio site is a static publication
            that tracks nothing about you.
          </p>
        </div>
      </header>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>Visitor Privacy</h2>
            </div>
            <div>
              <ul>
                <li>
                  <strong>No Analytics or Tracking Scripts:</strong> I load zero Google Analytics,
                  tracking pixels, session recorders, fingerprinting scripts, or ads.
                </li>
                <li>
                  <strong>No Cookies or Profiling:</strong> No cookies, persistent identifiers, or
                  behavioral profiles are stored in your browser.
                </li>
                <li>
                  <strong>No Personal Information Collected:</strong> There are no sign-up forms,
                  newsletters, or telemetry endpoints. Every calculation—from ITU-R M.1371{' '}
                  <code className="mono">!AIVDM</code> bit-unpacking to Spherical Mercator
                  projection—runs locally in your browser tab and disappears when you close it.
                </li>
                <li>
                  <strong>Locked Hardware Permissions:</strong> My static hosting configuration sets{' '}
                  <code className="mono">
                    Permissions-Policy: camera=(), microphone=(), geolocation=()
                  </code>
                  . The AR simulator uses synthetic harbor coordinates instead of asking for your
                  device&rsquo;s GPS or camera.
                </li>
              </ul>
            </div>
          </div>

          <div
            className="editorial-split"
            style={{
              marginTop: '3rem',
              paddingTop: '2.5rem',
              borderTop: '1px solid var(--hairline-vellum-strong)',
            }}
          >
            <div>
              <h2>Archive Sanitization</h2>
            </div>
            <div>
              <p>
                Before publishing this revival of my private{' '}
                <code className="mono">ba5eem/logreader</code> repository (2018–2019), I audited
                every file:
              </p>
              <ul>
                <li>
                  All local development Wi-Fi access-point credentials, SSH passwords, cloud
                  experiment ARNs, local hostnames, and internal notes are excluded from this
                  codebase and static build.
                </li>
                <li>
                  Raw captured harbor AIS logs from my 2018 field tests were replaced with a
                  specification-compliant synthetic <code className="mono">!AIVDM</code> &amp;{' '}
                  <code className="mono">$GPRMC</code> generator modeling fictional vessels.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
