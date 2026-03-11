import React, {useEffect, useMemo, useState, useRef} from "react";
import FormField from "../../components/FormField/FormField";
import {useNavigate} from "react-router-dom";
import Button from "../../components/Button/Button";
import styles from "./mcp_upload_form.module.css";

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
    "Data management",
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

    const DESCRIPTION_MAX = 1500;
    const TAG_LIMIT = 12;

    const INITIAL_FORM = {
        name: "",
        githubUrl: "",
        businessPurpose: "",
        category: "",
        maturityLevel: "",
        agencies: "",
        tags: "",
        description: "",
        nistAttestation: false,
    }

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
            <div className={styles.fieldError}>
                {requiredErrors[field]}
            </div>
        );
    }

export default function SubmitMCP() {
    const [form, setForm] = useState(INITIAL_FORM);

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

        else if (form.description.trim().length > DESCRIPTION_MAX)
                errors.description = "Exceeded Character Limit (Maximum 1500 Characters Allowed).";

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

            setForm(INITIAL_FORM);
            setCustomCategory("");
            setAgencyQuery("");
            setTagQuery("");
            setTouched({});
            setTagsMsg("");
            setHighlightIndex(0);

            window.scrollTo({top: 0, behavior: "smooth"});

            setTimeout(() => {
                setSubmitState({status: "idle", message: ""});
            }, 4000)


        } catch (err) {
            setSubmitState({
                status: "error: ",
                message: "Something went wrong. Try again.",
            });
            console.log(err);
        }
    }


    const inputClass = (field) =>
        touched[field] && requiredErrors[field]
            ? `${styles.input} ${styles.inputError}`
            : styles.input;

    const textareaClass = (field) =>
        touched[field] && requiredErrors[field]
            ? `${styles.textarea} ${styles.inputError}`
            : styles.textarea;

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
      setTagsMsg(""); // clear message once there's room again
    }

    // Logic for tracking tags length
    const tagCount = selectedTags.length
    const tagsFull = tagCount >= TAG_LIMIT;

    // Description Constants for form
    const descLen = form.description.trim().length;   // Total number of characters
    const metLimit = descLen <= DESCRIPTION_MAX;        // Determines if max characters are met


    const descTouched = !!touched.description;
    const descInvalid = descLen > DESCRIPTION_MAX;

    const descCounterColor = !descTouched
        ? "#555"
        : descInvalid
            ? "crimson"
            : "#15803d"

    // Cancel button => takes you back home
    const navigate = useNavigate();

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h1 className={styles.title}>MCP Server Upload Form</h1>
                <p className={styles.subtitle}>
                    Submit an MCP server for federal reuse. Your submission will be marked <b>Pending Review</b> until a Security Reviewer evaluates it.
                </p>

                <div className={styles.nistNote}>
                    <b>NIST AI RMF note (MVP):</b> This marketplace review workflow references the NIST AI Risk
                    Management Framework (Govern, Map, Measure, Manage). In the MVP, submitters attest they are
                    providing accurate metadata and have considered applicable guidance:
                    <a
                        href="https://www.nist.gov/itl/ai-risk-management-framework"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <b> click to learn more</b>
                    </a>.
                    Formal compliance checks occur in Security Review in order to be approved for publishing.
                </div>
            </header>

            {submitState.status !== "idle" && (
                        <div
                            className={`${styles.alert} ${submitState.status === "success" ? styles.alertSuccess : styles.alertError}`}
                        >
                            {submitState.message}
                        </div>
                    )}

            <form onSubmit={onSubmit} className={styles.form}>
                {/* Row 1 */}
                <div className={styles.row2}>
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
                      className={inputClass("name")}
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
                      className={inputClass("githubUrl")}
                    />
                  </FormField>
                </div>

                {/* Row 2 */}
                <div className={styles.row2}>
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
                        className={inputClass("category")}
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
                          className={inputClass("category")}
                          style={{ marginTop: 8 }}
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
                      className={inputClass("maturityLevel")}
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
                    className={inputClass("businessPurpose")}
                  />
                </FormField>

                {/* Agencies */}
                <FormField
                  label="Agencies"
                  required
                  tip={tip("Select the agencies that would realistically use this server. You can add multiple.", "Agencies")}
                  error={err("agencies")}
                >
                  <div className={styles.suggestionsContainer}>

                    {/* Chips */}
                    {selectedAgencies.length > 0 && (
                      <div className={styles.chipGroup}>
                        {selectedAgencies.map((a) => (
                          <span key={a} className={styles.chip}>
                            {a}
                            <button
                              type="button"
                              onClick={() => removeAgency(a)}
                              className={styles.chipRemove}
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
                      className={inputClass("agencies")}
                    />

                    {/* Suggestions dropdown */}
                    {agencySuggestions.length > 0 && (
                      <div ref={suggestionsRef} className={styles.suggestions}>
                        {agencySuggestions.map((a, i) => (
                          <button
                            key={a}
                            data-idx={i}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => addAgency(a)}
                            className={i === highlightIndex ? styles.suggestionItemHighlighted : styles.suggestionItem}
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
                  <div className={styles.columnGroup}>
                    {/* Chips */}
                    {selectedTags.length > 0 && (
                      <div className={styles.chipGroup}>
                        {selectedTags.map((t) => (
                          <span key={t} className={styles.chip}>
                            {t}
                            <button
                              type="button"
                              onClick={() => removeTag(t)}
                              className={styles.chipRemove}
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
                      className={inputClass("tags")}
                    />

                    {/* Message (limit reached, etc.) */}
                    {tagsMsg ? (
                      <div className={styles.tagsMsg}>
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
                      {metLimit
                        ? `✓ ${descLen} / ${DESCRIPTION_MAX} characters`
                        : `${descLen} / ${DESCRIPTION_MAX} characters`}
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
                    className={textareaClass("description")}
                  />
                </FormField>

                {/* NIST attestation */}
                <FormField
                  label="NIST AI RMF Attestation"
                  required
                  tip={{
                      title: "NIST AI RMF",
                      body: "For MVP: you're attesting your metadata is accurate and you've considered relevant guidance. Formal checks happen during Security Review.",
                      href: "https://www.nist.gov/itl/ai-risk-management-framework",
                      linkText: "For more information, click here"
                    }}
                  error={err("nistAttestation")}
                >
                  <div
                    className={`${styles.nistBox} ${err("nistAttestation") ? styles.nistBoxError : styles.nistBoxDefault}`}
                  >
                    <label className={styles.nistLabel}>
                      <input
                        type="checkbox"
                        checked={form.nistAttestation}
                        onChange={(e) => updateField("nistAttestation", e.target.checked)}
                        onBlur={() => markTouched("nistAttestation")}
                        style={{ marginTop: 3 }}
                      />

                      <div className={styles.nistText}>
                        I confirm this submission includes accurate metadata and has considered applicable NIST AI RMF guidance
                        for federal use (MVP attestation).
                      </div>
                    </label>
                  </div>
                </FormField>

                {/* Submit */}
                <div className={styles.submitRow}>
                    <Button type="submit">
                      Upload MCP Server
                    </Button>
                    <Button onClick={() => navigate("/")}>
                      Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
}
