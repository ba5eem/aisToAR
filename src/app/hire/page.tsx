import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hire Me — Systems, Cloud & Full-Stack Software Engineer',
  description:
    'Looking for an engineer who ships across hardware telemetry, cloud infrastructure, DevOps, and full-stack product? Here is what my work proves and how to reach me.',
};

export default function HirePage() {
  return (
    <>
      <header className="monograph-header">
        <div className="container">
          <h1>I ship across hardware, cloud, and product.</h1>
          <p className="lead">
            If your team needs an engineer who can take an ambiguous technical problem from raw wire
            protocols and infrastructure automation all the way to a crisp, reliable user
            interface—let&rsquo;s talk.
          </p>
        </div>
      </header>

      <section className="surface-vellum section-pad">
        <div className="container">
          <div className="editorial-split">
            <div>
              <h2>What my code proves.</h2>
              <p>
                Anyone can generate boilerplate today. What you can&rsquo;t fake is years of
                wrestling with real hardware constraints, debugging asynchronous systems in the
                field, critiquing my own past trade-offs honestly, and shipping increasingly
                capable infrastructure.
              </p>
            </div>

            <div>
              <div className="spec-table-wrap">
                <table className="spec-table">
                  <thead>
                    <tr>
                      <th>Engineering Area</th>
                      <th>Verified Evidence in My Projects</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Systems &amp; Edge Telemetry</strong></td>
                      <td>Built real-time VHF AIS &amp; NMEA serial ingestion (<code className="mono">AIS-to-AR</code>), headless Linux Pi AP nodes, and multi-protocol REST/WebSocket/MQTT/LoRaWAN ingestion (<code className="mono">Conspectus</code>).</td>
                    </tr>
                    <tr>
                      <td><strong>Cloud, DevOps &amp; Isolation</strong></td>
                      <td>Architected per-event isolated Docker/PostGIS stacks with dedicated orchestrators, Traefik TLS, Prometheus/Grafana observability, Kubernetes PaaS, and Azure/AWS deployments.</td>
                    </tr>
                    <tr>
                      <td><strong>Spatial &amp; Full-Stack Product</strong></td>
                      <td>TypeScript, Node.js, Fastify/Express, React, MapLibre 3D, PostGIS, Spherical Mercator/ENU math, and ARKit/ViroReact spatial computing (<code className="mono">Spectavi</code>, <code className="mono">AIS-to-AR</code>).</td>
                    </tr>
                    <tr>
                      <td><strong>Communication &amp; Leadership</strong></td>
                      <td>Former JavaScript Instructor (DevLeague), Apple Retail leadership &amp; curriculum lead, and co-author of formal technical reports and live stakeholder briefings.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '3.25rem',
              padding: 'clamp(1.75rem, 4vw, 2.75rem)',
              backgroundColor: 'var(--ink-abyss)',
              color: 'var(--text-on-dark)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <h2 style={{ color: 'var(--text-on-dark)' }}>Get in touch</h2>
            <p style={{ color: 'var(--text-muted-dark)', maxWidth: '64ch' }}>
              I&rsquo;m open to senior/staff full-stack, platform/DevOps, cloud infrastructure, and
              spatial/IoT systems engineering roles. No tracking forms—reach out directly:
            </p>

            <div className="btn-row" style={{ marginTop: '1.75rem' }}>
              <a
                href="mailto:baseem@gmail.com?subject=Engineering%20Opportunity%20%E2%80%94%20AIS-to-AR%20Portfolio"
                id="hire-cta-email"
                className="btn-primary"
              >
                Email Me Directly →
              </a>
              <a
                href="https://github.com/ba5eem"
                id="hire-cta-github"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                GitHub (@ba5eem) ↗
              </a>
              <a
                href="https://conspectus.cyclebyte.dev"
                id="hire-cta-conspectus"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Conspectus (Cyclebyte) ↗
              </a>
              <a
                href="https://eleve.cyclebyte.dev"
                id="hire-cta-eleve"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Elevé (Cyclebyte) ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
