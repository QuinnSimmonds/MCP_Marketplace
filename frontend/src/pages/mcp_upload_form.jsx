// Import statements
import React, {useEffect, useMemo, useState, useRef} from "react";
import FormField from "../component/FormField.jsx";
import CheckField from "../component/CheckField.jsx";
import Button from "../component/Button.jsx";

const CFO_ACT_AGENCIES = [
    "Department of Agriculture (USDA)",
    "Department of Commerce (DOC)",
    "Department of Defense (DoD)",
    "Department of Education (ED)",
    "Department of Energy (DOE)",
    "Department of Health and Human Services (HHS)",
    "Department of Homeland Security (DHS)",
    "Department of Housing and Urban Development (HUD)",
    "Department of the Interior (DOI)",
    "Department of Justice (DOJ)",
    "Department of State (DOS)",
    "Department of Transportation (DOT)",
    "Department of the Treasury (Treasury)",
    "Department of Veterans Affairs (VA)",
    "Environmental Protection Agency (EPA)",
    "General Services Administration (GSA)",
    "National Aeronautics and Space Administration (NASA)",
    "National Science Foundation (NSF)",
    "Nuclear Regulatory Commission (NRC)",
    "Office of Personnel Management (OPM)",
    "Small Business Administration (SBA)",
    "Social Security Administration (SSA)",
    "U.S. Agency of International Development (USAID)",
];

const CATEGORIES = [
    "Records Management / FOIA",
    "Case Management",
    "Workflow Automation",
    "Document Processing / OCR",
    "Knowledge Retrieval / Search",
    "Data Integration / ETL",
    "Analytics / Reporting",
    "Monitoring / Alerting",
    "Security / Compliance",
    "Identity / Access Support",
    "Customer Support / Public Interaction",
    "Internal Operations Support",
    "Research / Decision Support",
    "Geospatial / Mapping",
    "Scientific / Engineering Support",
    "Other",
];

const MATURITY_LEVELS = [
    "Prototype",
    "Pilot",
    "Production",
];

    const DESCRIPTION_MIN = 1500;
    const TAG_LIMIT = 12;

function isValidUrl(value) {
    try {
        const u = new URL(value);
        return u.protocol === "http:" || u.protocol === "https:";
    }
    catch {
        return false;
    }
}

function FieldError({ field, touched, requiredErrors }) {
        if (!touched[field] || !requiredErrors[field]) return null;
        return (
            <div style={{marginTop: 6, color: "crimson", fontSize: 13}}>
                {requiredErrors[field]}
            </div>
        );
    }

export default function SubmitMCP() {
    const [form, setForm] = useState({
        name: "",
        githubUrl: "",
        businessPurpose: "",
        category: "",
        maturityLevel: "",
        agencies: "",
        tags: "",
        description: "",
        nistAttestation: false,
    });

    const [touched, setTouched] = useState({});
    const [submitState, setSubmitState] = useState({
        status: "idle",
        message: "",
    });

        // Variables for category section
    const [customCategory, setCustomCategory] = useState("");

    const requiredErrors = useMemo(() => {
        const errors = {};

        if (!form.name.trim()) errors.name="MCP server name is required.";
        if (!form.githubUrl.trim()) errors.githubUrl = "Github link is required.";
        else if (!isValidUrl(form.githubUrl)) errors.githubUrl = "Enter a valid URL (https://...).";

        if (!form.businessPurpose.trim()) errors.businessPurpose = "Business purpose is required.";

        if (!form.category) {
            errors.category = "Category is required.";
        }
        else if (form.category === "Other" && !customCategory.trim()) {
            errors.category = "Please specify the category";
        }

        if (!form.maturityLevel) errors.maturityLevel = "Maturity level is required.";

        if (!form.description.trim()) errors.description = "Description is required.";
        else if (form.description.trim().length < DESCRIPTION_MIN)
                errors.description = "Please add a bit more detail (at least 1500 characters).";

        if (!form.agencies.trim()) errors.agencies = "Relevant agencies are required.";
        if (!form.nistAttestation) errors.nistAttestation = "You must confirm Nist AI RMF alignment.";

        return errors;
    }, [form, customCategory]);

    function updateField(key, value) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    function markTouched(key) {
        setTouched((prev) => ({ ...prev, [key]: true }));
    }

    async function onSubmit(e) {
      e.preventDefault();

      setTouched({
          name: true,
          githubUrl: true,
          businessPurpose: true,
          category: true,
          maturityLevel: true,
          description: true,
          tags: true,
          agencies: true,
          nistAttestation: true,
      });

      if (Object.keys(requiredErrors).length) {
          setSubmitState({
              status: "error",
              message: "Fix the highlighted fields and try again."
          });
          return;
      }

      try {
          const payload = {
              ...form,
              category: form.category === "Other" ? customCategory.trim() : form.category,
          };
          const response = await fetch("http://localhost:8000/api/mcp-submissions/", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
          });

          if (!response.ok) {
              throw new Error("Submission failed");
          }

          const data = await response.json();

          setSubmitState({
              status: "success",
              message: "Submission received. Your MCP server is now Pending Review.",
          });

          console.log("Backend response:", data);

      } catch (err) {
          setSubmitState({
              status: "error: " + err,
              message: "Something went wrong. Try again.",
          });
      }
}

    const inputStyle = (field) => ({
        width: "100%",
        boxSizing: "border-box",
        padding: "10px 12px",
        borderRadius: 10,
        border: touched[field] && requiredErrors[field] ? "1px solid crimson" : "1px solid #d0d0d0",
        outline: "none",
    });

    const err = (field) => (touched[field] ? requiredErrors[field] : null);

    const tip = (body, title) => ({
      title: title,
      body,
    });

    // Functionality in Category section
    useEffect(() => {
        if (form.category !== "Other") setCustomCategory("");  // Erase previous content
    }, [form.category]);


    // Helper for agencies section
    const splitAgencies = (s) =>
        (s || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean);

    // Variables for agency section
    const joinAgencies = (arr) => arr.join(", ");
    const [agencyQuery, setAgencyQuery] = useState("");
    const [highlightIndex, setHighlightIndex] = useState(0);
    const suggestionsRef = useRef(null);
    const selectedAgencies = useMemo(() => splitAgencies(form.agencies), [form.agencies]);

    const agencySuggestions = useMemo(() => {
        const q = agencyQuery.trim().toLowerCase();
        if (!q) return [];
        return CFO_ACT_AGENCIES
            .filter((a) => a.toLowerCase().includes(q))
            .filter((a) => !selectedAgencies.includes(a))
            .slice(0, 8);
    }, [agencyQuery, selectedAgencies]);

    useEffect(() => {
        const container = suggestionsRef.current;
        if (!container) return;

        const el = container.querySelector(`[data-idx="${highlightIndex}"]`);
        if (!el) return;

        el.scrollIntoView({ block: "nearest" });

    }, [highlightIndex, agencySuggestions.length]); // Allows the box of options to move with keystrokes

    useEffect(() => {
        setHighlightIndex(0);
    }, [agencyQuery]);      // Highlights current agency option when searching using keystrokes

    function addAgency(a) {
        const next = [...selectedAgencies, a];
        updateField("agencies", joinAgencies(next));
        setAgencyQuery("");         // Adds an agency to the upload submission
    }

    function removeAgency(a) {
        const next = selectedAgencies.filter((x) => x !== a);
        updateField("agencies", joinAgencies(next));  // removes selected agency from submission
    }

    // Helpers for the tag section
    const splitTags = (s) =>
        (s || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean);

    const normalizeTag = (t) =>
        t
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "")    // data access -> data-access
            .replace(/[^a-z0-9-_]/g, "")    // keeps input clean

    const joinTags = (arr) => arr.join(", ");
    const[tagQuery, setTagQuery] = useState("");
    const selectedTags = useMemo(() => splitTags(form.tags), [form.tags]);
    const [tagsMsg, setTagsMsg] = useState("");

    function addTag(raw) {
      const t = normalizeTag(raw);
      if (!t) return;
      if (selectedTags.includes(t)) return;

      if (selectedTags.length >= TAG_LIMIT) {
        setTagsMsg(`Tag limit reached (${TAG_LIMIT}). Remove one to add another.`);
        return;
      }

      const next = [...selectedTags, t].slice(0, TAG_LIMIT);
      updateField("tags", joinTags(next));
      setTagQuery("");
      setTagsMsg(""); // clear message on success
    }

    function removeTag(t) {
      const next = selectedTags.filter((x) => x !== t);
      updateField("tags", joinTags(next));
      setTagsMsg(""); // clear message once there’s room again
    }

    // Logic for tracking tags length
    const tagCount = selectedTags.length
    const tagsFull = tagCount >= TAG_LIMIT;

    // Description Constants for form
    const descLen = form.description.trim().length;   // Total number of characters
    const metMin = descLen >= DESCRIPTION_MIN;        // Determines if min characters are met

    const descTouched = !!touched.description;
    const descInvalid = descLen < DESCRIPTION_MIN;

    const descCounterColor = !descTouched
        ? "#555"
        : descInvalid
            ? "crimson"
            : "#15803d"


    return (
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "28px 18px" }}>
            <header style={{ marginBottom: 18 }}>
                <h1 style={{ margin: 0, fontSize: 28 }}>MCP Server Upload Form</h1>
                <p style={{ marginTop: 8, lineHeight: 1.4, color: "#333" }}>
                    Submit an MCP server for federal reuse. Your submission will be marked <b>Pending Review</b> until a Security Reviewer evaluates it.
                </p>

                <div
                    style={{
                        marginTop: 12,
                        padding: 12,
                        borderRadius: 12,
                        border: "1px solid #e6e6e6",
                        background: "#fafafa",
                        fontSize: 14,
                    }}
                >
                    <b>NIST AI RMF note (MVP):</b> This marketplace review workflow references the NIST AI Risk
                    Management Framework (Govern, Map, Measure, Manage). In the MVP, submitters attest they are
                    providing accurate metadata and have considered applicable guidance; formal compliance checks
                    occur in Security Review.
                </div>
            </header>

            {submitState.status !== "idle" && (
                        <div
                            style={{
                                padding: "10px 12px",
                                borderRadius: 12,
                                background: submitState.status === "success" ? "#eefcf1" : "#fff1f1",
                                border: submitState.status === "success" ? "1px solid #cfe9d4" : "1px solid #f0caca",
                                color: "#111",
                                fontSize: 14,
                            }}
                        >
                            {submitState.message}
                        </div>
                    )}

            <form onSubmit={onSubmit} style={{ display: "grid", gap: 16}}>
                {/* Row 1 */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}>
                  <FormField
                    label="MCP Server Name"
                    required
                    tip={tip("Use a clear, human-readable name. Think: what a reviewer would search for in a catalog.", "MCP Server Name")}
                    error={err("name")}
                  >
                    <input
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      onBlur={() => markTouched("name")}
                      placeholder="e.g., FOIA Document Retriever"
                      style={inputStyle("name")}
                    />
                  </FormField>

                  <FormField
                    label="GitHub Repository Url"
                    required
                    tip={tip("Paste the main repo URL (not a file). Example: https://github.com/org/repo. Private repos may be rejected for MVP.", "GitHub Repository URL")}
                    error={err("githubUrl")}
                  >
                    <input
                      value={form.githubUrl}
                      onChange={(e) => updateField("githubUrl", e.target.value)}
                      onBlur={() => markTouched("githubUrl")}
                      placeholder="https://github.com/org/repo"
                      style={inputStyle("githubUrl")}
                    />
                  </FormField>
                </div>

                {/* Row 2 */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}>
                  <FormField
                    label="Category"
                    required
                    tip={tip(
                      "Pick the closest match. If none fits, choose Other and create a new one.",
                      "Category"
                    )}
                    error={err("category")}
                  >
                    <>
                      <select
                        value={form.category}
                        onChange={(e) => updateField("category", e.target.value)}
                        onBlur={() => markTouched("category")}
                        style={inputStyle("category")}
                      >
                        <option value="">Select...</option>
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>

                      {form.category === "Other" && (
                        <input
                          value={customCategory}
                          onChange={(e) => setCustomCategory(e.target.value)}
                          onBlur={() => markTouched("category")}
                          placeholder="Enter custom category"
                          style={{ ...inputStyle("category"), marginTop: 8 }}
                        />
                      )}
                    </>
                  </FormField>

                  <FormField
                    label="Maturity Level"
                    required
                    tip={tip(
                      "Prototype = demo-level. Pilot = tested with limited users. Production = deployed and maintained.",
                      "Maturity Level"
                    )}
                    error={err("maturityLevel")}
                  >
                    <select
                      value={form.maturityLevel}
                      onChange={(e) => updateField("maturityLevel", e.target.value)}
                      onBlur={() => markTouched("maturityLevel")}
                      style={inputStyle("maturityLevel")}
                    >
                      <option value="">Select...</option>
                      {MATURITY_LEVELS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                {/* Business Purpose */}
                <FormField
                  label="Business Purpose"
                  required
                  tip={tip(
                    "One sentence on the operational problem this solves (ex: routing FOIA requests, automating intake, validating forms).",
                    "Business Purpose"
                  )}
                  error={err("businessPurpose")}
                >
                  <input
                    value={form.businessPurpose}
                    onChange={(e) => updateField("businessPurpose", e.target.value)}
                    onBlur={() => markTouched("businessPurpose")}
                    placeholder="e.g., streamline intake + routing"
                    style={inputStyle("businessPurpose")}
                  />
                </FormField>

                {/* Agencies */}
                <FormField
                  label="Agencies"
                  required
                  tip={tip("Select the agencies that would realistically use this server. You can add multiple.", "Agencies")}
                  error={err("agencies")}
                >
                  <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10 }}>

                    {/* Chips */}
                    {selectedAgencies.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {selectedAgencies.map((a) => (
                          <span
                            key={a}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "8px 12px",
                              borderRadius: 999,
                              border: "1px solid #d0d0d0",
                              background: "#f7f7f7",
                              fontSize: 13,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {a}
                            <button
                              type="button"
                              onClick={() => removeAgency(a)}
                              style={{
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                fontSize: 14,
                                lineHeight: 1,
                                color: "#444",
                              }}
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Input */}
                    <input
                      value={agencyQuery}
                      onChange={(e) => setAgencyQuery(e.target.value)}
                      onBlur={() => markTouched("agencies")}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !agencyQuery && selectedAgencies.length > 0) {
                          e.preventDefault();
                          removeAgency(selectedAgencies[selectedAgencies.length - 1]);
                          return;
                        }

                        if (!agencySuggestions.length) return;

                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setHighlightIndex((i) => Math.min(i + 1, agencySuggestions.length - 1));
                        }

                        if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setHighlightIndex((i) => Math.max(i - 1, 0));
                        }

                        if (e.key === "Enter") {
                          e.preventDefault();
                          addAgency(agencySuggestions[highlightIndex]);
                        }

                        if (e.key === "Escape") {
                          e.preventDefault();
                          setAgencyQuery("");
                        }
                      }}
                      placeholder={selectedAgencies.length ? "Add another agency..." : "Type to search for CFO Act Agencies..."}
                      style={inputStyle("agencies")}
                    />

                    {/* Suggestions dropdown */}
                    {agencySuggestions.length > 0 && (
                      <div
                        ref={suggestionsRef}
                        style={{
                          position: "absolute",
                          top: "100%",
                          marginTop: 4,
                          zIndex: 10,
                          left: 0,
                          right: 0,
                          border: "1px solid #d0d0d0",
                          borderRadius: 12,
                          background: "white",
                          maxHeight: 220,
                          overflow: "auto",
                          boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                        }}
                      >
                        {agencySuggestions.map((a, i) => (
                          <button
                            key={a}
                            data-idx={i}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => addAgency(a)}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "10px 12px",
                              border: "none",
                              background: i === highlightIndex ? "#eef4ff" : "white",
                              cursor: "pointer",
                            }}
                          >
                            {a}
                          </button>
                        ))}
                      </div>
                    )}

                  </div>
                </FormField>

                {/* Labels / Tags / Keywords */}
                <FormField
                  label="Labels / Tags"
                  tip={tip(
                    "Short keywords for search. Examples: foia, ocr, etl, auditing, case-mgmt. Max 12.",
                    "Tags"
                  )}
                  right={
                    <span style={{ color: tagsFull ? "crimson" : "#111" }}>
                      {tagCount} / {TAG_LIMIT} used
                    </span>
                  }
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {/* Chips */}
                    {selectedTags.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {selectedTags.map((t) => (
                          <span
                            key={t}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "8px 12px",
                              borderRadius: 999,
                              border: "1px solid #d0d0d0",
                              background: "#f7f7f7",
                              fontSize: 13,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {t}
                            <button
                              type="button"
                              onClick={() => removeTag(t)}
                              style={{
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                fontSize: 14,
                                lineHeight: 1,
                                color: "#444",
                              }}
                              aria-label={`Remove ${t}`}
                              title="Remove"
                            >
                              x
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Input */}
                    <input
                      value={tagQuery}
                      onChange={(e) => setTagQuery(e.target.value)}
                      onBlur={() => markTouched("tags")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          addTag(tagQuery);
                          return;
                        }
                        if (e.key === "Backspace" && !tagQuery && selectedTags.length > 0) {
                          e.preventDefault();
                          removeTag(selectedTags[selectedTags.length - 1]);
                        }
                      }}
                      placeholder={
                        selectedTags.length ? "Add another tag..." : "Type a tag and press enter (e.g., foia, etl, audit)"
                      }
                      style={inputStyle("tags")}
                    />

                    {/* Message (limit reached, etc.) */}
                    {tagsMsg ? (
                      <div style={{ color: "crimson", fontSize: 13 }}>
                        {tagsMsg}
                      </div>
                    ) : null}
                  </div>
                </FormField>

                {/* Description */}
                <FormField
                  label="Description"
                  required
                  tip={tip(
                    "Include: what it does, who uses it, inputs/outputs, data handled (if any), and one concrete use case example.",
                    "Description"
                  )}
                  right={
                    <span style={{ color: descCounterColor }}>
                      {metMin
                        ? `✓ ${descLen} characters provided`
                        : `${descLen} of ${DESCRIPTION_MIN} required`}
                    </span>
                  }
                  error={err("description")}
                >
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    onFocus={() => markTouched("description")}
                    onBlur={() => markTouched("description")}
                    placeholder="Include: what the server does, what problem it solves, who should use it, and an example use case."
                    rows={6}
                    style={{
                      ...inputStyle("description"),
                      resize: "vertical",
                      fontFamily: "inherit",
                      minHeight: 140,
                    }}
                  />
                </FormField>

                {/* NIST attestation */}
                <FormField
                  label="NIST AI RMF Attestation"
                  required
                  tip={{
                      title: "NIST AI RMF",
                      body: "For MVP: you’re attesting your metadata is accurate and you've considered relevant guidance. Formal checks happen during Security Review.",
                      href: "https://www.nist.gov/itl/ai-risk-management-framework",
                      linkText: "For more information, click here"
                    }}
                  error={err("nistAttestation")}
                >
                  <div
                    style={{
                      borderRadius: 14,
                      border: err("nistAttestation") ? "1px solid crimson" : "1px solid #e6e6e6",
                      background: err("nistAttestation") ? "#fff5f5" : "#fafafa",
                      padding: 14,
                    }}
                  >
                    <label style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <input
                        type="checkbox"
                        checked={form.nistAttestation}
                        onChange={(e) => updateField("nistAttestation", e.target.checked)}
                        onBlur={() => markTouched("nistAttestation")}
                        style={{ marginTop: 3 }}
                      />

                      <div style={{ fontSize: 14, lineHeight: 1.4 }}>
                        I confirm this submission includes accurate metadata and has considered applicable NIST AI RMF guidance
                        for federal use (MVP attestation).
                      </div>
                    </label>
                  </div>
                </FormField>

                {/* Submit */}
                <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
                    <Button type="submit">
                      Upload MCP Server
                    </Button>
                </div>
            </form>
        </div>
    );
}
