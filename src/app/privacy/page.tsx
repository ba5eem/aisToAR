import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy & Archival Data Policy',
  description:
    'Pelorus by Cyclebyte collects zero personal data, uses zero cookies or analytics, and serves 100% synthetic maritime telemetry.',
};

export default function PrivacyPage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>Zero tracking. Zero telemetry collected.</h1>
          <p className="lead">
            In keeping with Cyclebyte&rsquo;s engineering philosophy, this portfolio exhibition is a
            pure static publication that observes nothing about its visitors.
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
                  <strong>No Analytics or Tracking Scripts:</strong> This site loads zero Google
                  Analytics, tracking pixels, session recorders, fingerprinting scripts, or
                  advertising networks.
                </li>
                <li>
                  <strong>No Cookies or Local Profiling:</strong> No cookies, persistent identifiers,
                  or behavioral profiles are stored in your browser.
                </li>
                <li>
                  <strong>No Personal Information Collected:</strong> There are no sign-up forms,
                  newsletters, paywalls, or telemetry endpoints. Every interactive calculation—from
                  ITU-R M.1371 <code className="mono">!AIVDM</code> bit-unpacking to Spherical
                  Mercator projection—runs locally inside your browser tab and is discarded when you
                  close the page.
                </li>
                <li>
                  <strong>Locked Hardware Permissions:</strong> Our static hosting configuration
                  explicitly sets{' '}
                  <code className="mono">
                    Permissions-Policy: camera=(), microphone=(), geolocation=()
                  </code>
                  . Even the Augmented Reality simulation uses deterministic synthetic coordinates
                  rather than requesting your device&rsquo;s GPS or camera.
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
              <h2>Historical Artifact Sanitization</h2>
            </div>
            <div>
              <p>
                Before building this exhibition, the original private{' '}
                <code className="mono">ba5eem/logreader</code> repository (2018–2019) underwent a
                comprehensive security and information-disclosure audit:
              </p>
              <ul>
                <li>
                  All local development Wi-Fi access-point credentials, SSH passwords, cloud
                  experiment ARNs, local machine hostnames, and internal meeting notes were excluded
                  from this codebase and static build output.
                </li>
                <li>
                  Raw captured harbor AIS logs from 2018 field tests were replaced with a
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
