import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import { PROJECTS, PROJECT_CATEGORIES } from "../data/index.js";
import "../styles/all-projects.css";

const MotionDiv = motion.div;

export default function AllProjects({ onBack }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return PROJECTS.filter((project) => {
      if (selectedCategory !== "All") {
        if (project.category !== selectedCategory) {
          return false;
        }
      }

      if (q) {
        const titleMatch = project.title.toLowerCase().includes(q);
        const summaryMatch = project.summary?.toLowerCase().includes(q);
        const roleMatch = project.role?.toLowerCase().includes(q);
        const techMatch = project.tech?.some((t) => t.toLowerCase().includes(q));
        const categoryMatch = project.category?.toLowerCase().includes(q);

        return titleMatch || summaryMatch || roleMatch || techMatch || categoryMatch;
      }

      return true;
    });
  }, [searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts = { All: PROJECTS.length };
    PROJECTS.forEach((p) => {
      const cat = p.category || "Web Applications";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="allProjectsContainer">
      {/* Subpage Breadcrumb / Back Navigation */}
      <div className="allProjectsTopBar">
        <button
          type="button"
          onClick={onBack}
          className="allProjectsBackBtn"
          aria-label="Back to portfolio"
          title="Back to portfolio"
        >
          <ArrowLeft size={16} />
          <span className="allProjectsBackText">Back to Portfolio</span>
        </button>

        {/* Neutral Meta Pill (Pulsing dot removed) */}
        <div className="allProjectsMetaPill">
          <span>INDEX // {PROJECTS.length} WORKS</span>
        </div>
      </div>

      {/* Hero Section Header (Same design concept as Home's Works header) */}
      <div className="worksSectionHeader allProjectsSectionHeader">
        <h1 className="worksSectionTitle allProjectsTitle">
          <span className="allProjectsTitleWord">ALL</span>{" "}
          <span className="allProjectsTitleWord">PROJECTS</span>
        </h1>
        <div className="worksSectionMeta allProjectsMeta">
          <div className="worksMetaLabel">CATALOG & EXPERIMENTAL ARCHIVE</div>
          <div className="worksMetaTags">
            <span>{PROJECTS.length} WORKS</span>
            <span>FULL STACK</span>
            <span>EDITORIAL</span>
            <span>SYSTEMS</span>
          </div>
        </div>
      </div>

      <div className="allProjectsSubtitle">
        <p>
          A comprehensive collection of {PROJECTS.length} digital works — including production agency platforms, 
          IoT automation systems, speculative design labs, typography specimens, and independent publications.
        </p>
      </div>

      {/* Full-Width Controls & Category Filters */}
      <div className="allProjectsControlsWrap">
        <div className="allProjectsControlsBar">
          {/* Search Box */}
          <div className="allProjectsSearchBox">
            <Search size={17} className="allProjectsSearchIcon" />
            <input
              type="text"
              className="allProjectsSearchInput"
              placeholder="Search by project name, tech stack (React, IoT, GoHighLevel), role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search all projects"
            />
            {searchQuery && (
              <button
                type="button"
                className="allProjectsClearBtn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search input"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Category Tabs (Neutral) */}
          <div className="allProjectsFilterTabs" role="tablist" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              const count = categoryCounts[category] || 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`allProjectsFilterTab ${isActive ? "active" : ""}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  <span>{category}</span>
                  <span className="tabCount">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="allProjectsSummaryRow">
          <span>
            Showing <strong>{filteredProjects.length}</strong> of {PROJECTS.length} projects
            {selectedCategory !== "All" && ` in ${selectedCategory}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </span>

          {(selectedCategory !== "All" || searchQuery) && (
            <button
              type="button"
              className="allProjectsResetBtn"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Full-Width Projects Grid */}
      <div className="allProjectsFullWidthGrid">
        <AnimatePresence mode="popLayout">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, index) => {
              const hasLinks =
                (project.live && project.live !== "#") || (project.github && project.github !== "#");

              const cardLink =
                (project.live && project.live !== "#")
                  ? project.live
                  : (project.github && project.github !== "#" ? project.github : null);
              const CardElement = cardLink ? "a" : "article";
              const cardProps = cardLink
                ? {
                    href: cardLink,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    title: `View ${project.title}`,
                  }
                : {};

              return (
                <MotionDiv
                  key={project.id || project.title}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.02, 0.25) }}
                  className="allProjectsCardMotion"
                >
                  <CardElement
                    {...cardProps}
                    className={`allProjectsCard ${cardLink ? "isClickable" : ""}`}
                    style={{
                      "--project-bg": project.accent || "#111116",
                    }}
                  >
                    {/* Media Header Section - Full Cover Thumbnail, No Inner Borders */}
                    <div className="allProjectsCardMedia">
                      {project.mockup ? (
                        <img
                          src={project.mockup}
                          alt={project.title}
                          className="allProjectsCardMockupImg"
                          loading="lazy"
                        />
                      ) : (
                        <div className="allProjectsCardPlaceholder">Preview Coming Soon</div>
                      )}

                      {/* Top Vignette Gradient for Legible Badges */}
                      <div className="allProjectsCardOverlay" aria-hidden="true" />

                      {/* Floating Top Bar: Logo (left) and Clean Metadata Badges (right) */}
                      <div className="allProjectsCardTopRow">
                        {project.logo && (
                          <div
                            className={`allProjectsCardLogoWrap ${project.logoBg ? "hasCustomLogoBg" : ""}`}
                            style={project.logoBg ? { background: project.logoBg } : undefined}
                            title={`${project.title} logo`}
                          >
                            <img
                              src={project.logo}
                              alt={`${project.title} logo`}
                              className="allProjectsCardLogo"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="allProjectsCardMeta">
                          <span className="allProjectsCardMetaBadge">PROJECT {String(index + 1).padStart(2, "0")}</span>
                          {project.category && (
                            <span className="allProjectsCardMetaBadge allProjectsCardCategoryBadge">
                              {project.category}
                            </span>
                          )}
                          <span className="allProjectsCardMetaBadge">{project.year || "2026"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Content Body - Horizontal Title, Clean Summary, and Live Link (Matching Screenshot) */}
                    <div className="allProjectsCardBody">
                      <div className="allProjectsCardInfo">
                        <h3 className="allProjectsCardTitle">{project.title}</h3>
                        {project.summary && (
                          <p className="allProjectsCardSummary">{project.summary}</p>
                        )}
                        {hasLinks && (
                          <div className="allProjectsCardLinks">
                            {project.live && project.live !== "#" && (
                              <a
                                href={project.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="allProjectsCardLinkOut"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span>Live Site</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}
                            {project.github && project.github !== "#" && (
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="allProjectsCardLinkOut"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span>Repository</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {(project.role || (project.tech && project.tech.length > 0)) && (
                        <div className="allProjectsCardDetails">
                          {project.role && <p className="allProjectsCardRole">{project.role}</p>}
                          {project.tech && project.tech.length > 0 && (
                            <div className="allProjectsCardTags">
                              {project.tech.map((tech) => (
                                <span key={tech} className="allProjectsCardTag">
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardElement>
                </MotionDiv>
              );
            })
          ) : (
            <div className="allProjectsEmptyState">
              <div className="allProjectsEmptyIcon">
                <Search size={26} />
              </div>
              <h3 className="allProjectsEmptyTitle">No Projects Found</h3>
              <p className="allProjectsEmptyDesc">
                No projects matched your search for "{searchQuery}". Try searching for something else or clearing the active filters.
              </p>
              <button
                type="button"
                className="allProjectsBackBtn"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
              >
                Clear all filters
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
