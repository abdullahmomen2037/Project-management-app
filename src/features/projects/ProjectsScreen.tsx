// Ported by Studio from the agreed design .studio/designs/screens/projects.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import "./ProjectsScreen.css";

/** The situations the design shows: the screen as it usually is, then each one drawn. Show the one the real data or request is in. */
export type ProjectsScreenSituation = "normal" | "empty" | "no-matches" | "not-allowed";

export function ProjectsScreen({ situation = "normal", onNavigate }: { situation?: ProjectsScreenSituation; onNavigate?: (path: string) => void }) {
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  return (
    <div className="studio-screen-projects" style={{ display: "contents" }}>
      <main data-screen="projects">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            {situation === "empty" ? (
              <section data-state="empty">
                <div className="ds-page pr-page">
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">Projects</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>Every piece of work, by client, status and lead.</p>
                    </div>
                    <div className="ds-actions">
                      <a href="/clients" className="ds-btn" data-goto="clients" onClick={goTo("/clients")}>Add a client</a>
                    </div>
                  </div>
                  <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="16" rx="2" />
                        <path d="M3 9h18M9 9v11" />
                      </svg>
                    </div>
                    <p className="ds-text">No projects yet. Add a project once you have a client.</p>
                    <a href="/project-detail" className="ds-btn" data-goto="project-detail" onClick={goTo("/project-detail")}>Add project</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "no-matches" ? (
              <section data-state="no-matches">
                <div className="ds-page pr-page">
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">Projects</h1>
                      <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>Every piece of work, by client, status and lead.</p>
                    </div>
                    <div className="ds-actions">
                      <a href="/project-detail" className="ds-btn" data-goto="project-detail" onClick={goTo("/project-detail")}>Add project</a>
                    </div>
                  </div>
                  <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                    </div>
                    <p className="ds-text">Nothing matched. Try fewer words.</p>
                    <a href="/search" className="ds-btn ds-btn-secondary" data-goto="search" onClick={goTo("/search")}>Clear filters</a>
                  </div>
                </div>
              </section>
            ) : null}
            {situation === "not-allowed" ? (
              <section data-state="not-allowed">
                <div className="ds-page pr-page">
                  <div className="ds-page-head">
                    <div>
                      <h1 className="ds-h1">Projects</h1>
                    </div>
                  </div>
                  <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <rect x="5" y="11" width="14" height="9" rx="2" />
                        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                      </svg>
                    </div>
                    <p className="ds-text">This app is for invited people. Ask your agency contact for access.</p>
                  </div>
                </div>
              </section>
            ) : null}
            {situation !== "empty" && situation !== "no-matches" && situation !== "not-allowed" ? (
              <div className="ds-page pr-page">
                <div className="ds-page-head">
                  <div>
                    <span className="pr-head-eyebrow" data-sample="">Thursday, 12 March 2026</span>
                    <h1 className="ds-h1" style={{ marginTop: "6px" }}>Projects</h1>
                    <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>Every piece of work, by client, status and lead.</p>
                  </div>
                  <div className="ds-actions">
                    <a href="/clients" className="ds-btn ds-btn-secondary" data-goto="clients" onClick={goTo("/clients")}>Clients</a>
                    {" "}
                    <a href="/project-detail" className="ds-btn" data-goto="project-detail" onClick={goTo("/project-detail")}>Add project</a>
                  </div>
                </div>
                <div className="pr-figures">
                  <div className="pr-fig">
                    <span className="pr-fig-label">Active</span>
                    {" "}
                    <span className="pr-fig-value" data-sample="">9</span>
                    {" "}
                    <span className="pr-fig-note" data-sample="">of 14 projects</span>
                  </div>
                  <div className="pr-fig">
                    <span className="pr-fig-label">On hold</span>
                    {" "}
                    <span className="pr-fig-value" data-sample="">2</span>
                    {" "}
                    <span className="pr-fig-note" data-sample="">Acme Studio, Vela HR</span>
                  </div>
                  <div className="pr-fig">
                    <span className="pr-fig-label">Due this week</span>
                    {" "}
                    <span className="pr-fig-value" data-sample="">4</span>
                    {" "}
                    <span className="pr-fig-note" data-sample="">next by 16 Mar</span>
                  </div>
                  <div className="pr-fig">
                    <span className="pr-fig-label">Hours tracked</span>
                    {" "}
                    <span className="pr-fig-value" data-sample="">412.5</span>
                    {" "}
                    <span className="pr-fig-note" data-sample="">this month</span>
                  </div>
                </div>
                <div className="pr-views">
                  <div className="pr-tabs-scroll">
                    <div className="ds-tabs" role="tablist">
                      <button className="ds-tab ds-active" role="tab" aria-selected="true" aria-controls="view-all">All (14)</button>
                      {" "}
                      <button className="ds-tab" role="tab" aria-selected="false" aria-controls="view-active">Active (9)</button>
                      {" "}
                      <button className="ds-tab" role="tab" aria-selected="false" aria-controls="view-due">Due soon (4)</button>
                      {" "}
                      <button className="ds-tab" role="tab" aria-selected="false" aria-controls="view-hold">On hold (2)</button>
                    </div>
                  </div>
                </div>
                <div className="ds-filter-bar pr-filters">
                  <label className="ds-search pr-search">
                    {" "}
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                    {" "}
                    <input className="ds-input ds-input-sm" type="search" placeholder="Search projects and clients" aria-label="Search projects and clients" />
                    {" "}
                  </label>
                  <select className="ds-select ds-input-sm" aria-label="Client">
                    <option>All clients</option>
                    <option>Acme Studio</option>
                    <option>Vela HR</option>
                    <option>Northgate Coffee</option>
                    <option>Meridian Bank</option>
                  </select>
                  <select className="ds-select ds-input-sm" aria-label="Lead">
                    <option>All leads</option>
                    <option>Priya Shah</option>
                    <option>Daniel Okafor</option>
                    <option>Mei Lin</option>
                  </select>
                  <select className="ds-select ds-input-sm" aria-label="Sort by">
                    <option>Sort: due date</option>
                    <option>Sort: project name</option>
                    <option>Sort: client</option>
                    <option>Sort: hours</option>
                  </select>
                  <span className="ds-spacer" />
                  {" "}
                  <a href="/search" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="search" onClick={goTo("/search")}>Clear filters</a>
                </div>
                <div id="view-all" className="ds-table-card pr-tablecard" role="tabpanel">
                  <div className="pr-sumbar">
                    <span className="pr-sum-item">
                      <span className="pr-sum-k">Selected 2</span>
                    </span>
                    {" "}
                    <span className="pr-sum-item">
                      <span className="pr-sum-k">Hours</span>
                      <span className="pr-sum-v" data-sample="">96.75</span>
                    </span>
                    {" "}
                    <span className="pr-sum-item">
                      <span className="pr-sum-k">Billable value</span>
                      <span className="pr-sum-v" data-sample="">$11,610.00</span>
                    </span>
                    {" "}
                    <span className="ds-spacer" />
                    {" "}
                    <a href="/timesheet" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                  </div>
                  <div className="ds-table-wrap">
                    <table className="ds-table ds-table-compact">
                      <thead>
                        <tr>
                          <th style={{ width: "32px" }} aria-label="Select" />
                          <th>Project</th>
                          <th className="ds-only-wide">Client</th>
                          <th>Status</th>
                          <th className="ds-only-wide">Lead</th>
                          <th style={{ textAlign: "right" }}>Due</th>
                          <th style={{ textAlign: "right" }} data-col="hours">Hours</th>
                          <th aria-label="Actions" />
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="pr-row-sel">
                          <td>
                            <input type="checkbox" className="ds-check" defaultChecked aria-label="Select Spring brand refresh" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#1.title" onClick={goTo("/project-detail")}>Spring brand refresh</a>
                            <div className="pr-sub" data-sample="">PRJ-0142</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#1.company name">Acme Studio</td>
                          <td>
                            <span className="ds-badge ds-badge-success" data-sample="Project#1.status">Active</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">PS</span>
                              <span className="pr-lead-name" data-sample="Project#1.lead">Priya Shah</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#1.due date">28 Mar 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#1.hours">62.5</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Spring brand refresh">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr className="pr-row-sel">
                          <td>
                            <input type="checkbox" className="ds-check" defaultChecked aria-label="Select Payroll portal redesign" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#2.title" onClick={goTo("/project-detail")}>Payroll portal redesign</a>
                            <div className="pr-sub" data-sample="">PRJ-0141</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#2.company name">Vela HR</td>
                          <td>
                            <span className="ds-badge ds-badge-warning" data-sample="Project#2.status">On hold</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">DO</span>
                              <span className="pr-lead-name" data-sample="Project#2.lead">Daniel Okafor</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#2.due date">21 Feb 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#2.hours">34.25</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Payroll portal redesign">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Packaging system for cold brew" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#3.title" onClick={goTo("/project-detail")}>Packaging system for cold brew</a>
                            <div className="pr-sub" data-sample="">PRJ-0139</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#3.company name">Northgate Coffee</td>
                          <td>
                            <span className="ds-badge ds-badge-success" data-sample="Project#3.status">Active</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">ML</span>
                              <span className="pr-lead-name" data-sample="Project#3.lead">Mei Lin</span>
                            </span>
                          </td>
                          <td className="pr-num pr-due-late" data-sample="Project#3.due date"><span className="pr-late-dot" aria-hidden="true" />10 Mar 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#3.hours">18.0</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Packaging system for cold brew">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Mobile app onboarding" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#4.title" onClick={goTo("/project-detail")}>Mobile app onboarding</a>
                            <div className="pr-sub" data-sample="">PRJ-0136</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#4.company name">Meridian Bank</td>
                          <td>
                            <span className="ds-badge ds-badge-success" data-sample="Project#4.status">Active</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">PS</span>
                              <span className="pr-lead-name" data-sample="Project#4.lead">Priya Shah</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#4.due date">16 Mar 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#4.hours">104.5</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Mobile app onboarding">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Annual report layout" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#5.title" onClick={goTo("/project-detail")}>Annual report layout</a>
                            <div className="pr-sub" data-sample="">PRJ-0133</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#5.company name">Harwell &amp; Finch</td>
                          <td>
                            <span className="ds-badge ds-badge-info" data-sample="Project#5.status">Planning</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">DO</span>
                              <span className="pr-lead-name" data-sample="Project#5.lead">Daniel Okafor</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#5.due date">02 Jun 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#5.hours">4.0</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Annual report layout">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Wayfinding signage" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#6.title" onClick={goTo("/project-detail")}>Wayfinding signage</a>
                            <div className="pr-sub" data-sample="">PRJ-0127</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#6.company name">Riverside Health</td>
                          <td>
                            <span className="ds-badge ds-badge-quiet" data-sample="Project#6.status">Complete</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">ML</span>
                              <span className="pr-lead-name" data-sample="Project#6.lead">Mei Lin</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#6.due date">31 Jan 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#6.hours">187.25</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Wayfinding signage">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Menu photography direction" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#7.title" onClick={goTo("/project-detail")}>Menu photography direction</a>
                            <div className="pr-sub" data-sample="">PRJ-0124</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#7.company name">Sable Kitchen</td>
                          <td>
                            <span className="ds-badge ds-badge-success" data-sample="Project#7.status">Active</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">PS</span>
                              <span className="pr-lead-name" data-sample="Project#7.lead">Priya Shah</span>
                            </span>
                          </td>
                          <td className="pr-num" data-sample="Project#7.due date">09 Apr 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#7.hours">21.5</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Menu photography direction">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <input type="checkbox" className="ds-check" aria-label="Select Investor deck template" />
                          </td>
                          <td>
                            <a href="/project-detail" className="pr-name pr-link" data-goto="project-detail" data-sample="Project#8.title" onClick={goTo("/project-detail")}>Investor deck template</a>
                            <div className="pr-sub" data-sample="">PRJ-0121</div>
                          </td>
                          <td className="ds-only-wide" data-sample="Client#8.company name">Lumen Ventures</td>
                          <td>
                            <span className="ds-badge ds-badge-danger" data-sample="Project#8.status">Active</span>
                          </td>
                          <td className="ds-only-wide">
                            <span className="pr-lead">
                              <span className="ds-avatar ds-avatar-sm" data-sample="">DO</span>
                              <span className="pr-lead-name" data-sample="Project#8.lead">Daniel Okafor</span>
                            </span>
                          </td>
                          <td className="pr-num pr-due-late" data-sample="Project#8.due date"><span className="pr-late-dot" aria-hidden="true" />05 Mar 2026</td>
                          <td className="pr-num" data-col="hours" data-sample="Project#8.hours">47.75</td>
                          <td>
                            <div className="ds-row-actions">
                              <a href="/project-detail" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="project-detail" onClick={goTo("/project-detail")}>Open</a>
                              <details className="ds-menu">
                                <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="More actions for Investor deck template">
                                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                                    <circle cx="5" cy="12" r="1.4" />
                                    <circle cx="12" cy="12" r="1.4" />
                                    <circle cx="19" cy="12" r="1.4" />
                                  </svg>
                                </summary>
                                <div className="ds-menu-list">
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Open project</a>
                                  {" "}
                                  <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>Edit project</a>
                                  {" "}
                                  <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>View client</a>
                                  {" "}
                                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Open time</a>
                                </div>
                              </details>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="pr-foot">
                    <span><span data-sample="">14</span> projects · <span data-sample="">6</span> clients</span>
                    {" "}
                    <span>Showing 8 of <span data-sample="">14</span></span>
                  </div>
                </div>
                <div id="view-active" role="tabpanel" hidden />
                <div id="view-due" role="tabpanel" hidden />
                <div id="view-hold" role="tabpanel" hidden />
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
