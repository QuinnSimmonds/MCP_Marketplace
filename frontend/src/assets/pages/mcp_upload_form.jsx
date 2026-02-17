// Import statements
import React, { useMemo, useState } from "react";

const CFO_ACT_AGENCIES = [
    "Department of Agriculture (USDA)",
    "Department of Commerve (DOC)",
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
    "Data Access / Retrieval",
    "Workflow Automation",
    "Security / Compliance",
    "Document Processing",
    "Customer Support / Chat",
    "Analytics / Reporting",
    "Other",
];

const MATURITY_LEVELS = [
    "Prototype",
    "Pilot",
    "Production",
];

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
        description: "",
        agencies: "",
        nistAttestation: false,
    });

    const [touched, setTouched] = useState({});
    const [submitState, setSubmitState] = useState({
        status: "idle",
        message: "",
    });


    const requiredErrors = useMemo(() => {
        const errors = {};

        if (!form.name.trim()) errors.name="MCP server name is required.";
        if (!form.githubUrl.trim()) errors.githubUrl = "Github link is required.";
        else if (!isValidUrl(form.githubUrl)) errors.githubUrl = "Enter a valid URL (https://...).";

        if (!form.businessPurpose.trim()) errors.businessPurpose = "Business purpose is required.";
        if (!form.category) errors.category = "Category is required.";
        if (!form.maturityLevel) errors.maturityLevel = "Maturity level is required.";

        if (!form.description.trim()) errors.description = "Description is required.";
        else if (form.description.trim().length < 80)
                errors.description = "Please add a bit more detail (at least 80 characters).";

        if (!form.agencies.trim()) errors.agencies = "Relevant agencies are required.";
        if (!form.nistAttestation) errors.nistAttestation = "You must confirm Nist AI RMF alignment.";

        return errors;
    }, [form]);

    function updateField(key, value) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    function markTouched(key) {
        setTouched((prev) => ({ ...prev, [key]: true }));
    }

    function toggleAgency(agency) {
        setForm((prev) => {
            const exists = prev.agencies.includes(agency);
            return {
                ...prev,
                agencies: exists ? prev.agencies.filter((a) => a !== agency) : [...prev.agencies, agency],
            };
        });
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
          const response = await fetch("http://localhost:8000/api/mcp-submissions/", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
              },
              body: JSON.stringify(form),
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
              status: "error",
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

    return (
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "28px 18px" }}>
            <header style={{ marginBottom: 18 }}>
                <h1 style={{ margin: 0, fontSize: 28 }}>Upload MCP Server</h1>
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
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14}}>
                    <div style={{ minWidth: 0 }}>
                        <label style={{ fontWeight: 600 }}> MCP Server Name *</label>
                        <input
                            value={form.name}
                            onChange={(e) => updateField("name", e.target.value)}
                            onBlur={() => markTouched("name")}
                            placeholder='e.g., FOIA Document Retriever'
                            style={inputStyle("name")}
                        />
                        <FieldError field="name" touched={touched} requiredErrors={requiredErrors} />

                    </div>

                    <div>
                        <label style={{ fontWeight: 600 }}>GitHub Repository Url *</label>
                        <input
                            onChange={(e) => updateField("githubUrl", e.target.value)}
                            onBlur={() => markTouched("githubUrl")}
                            placeholder='https://github.com/org/repo'
                            style={inputStyle("githubUrl")}
                        />
                        <FieldError field="githubUrl" touched={touched} requiredErrors={requiredErrors} />

                    </div>
                </div>

                {/* Row 2 */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14}}>
                    <div style={{ minWidth: 0 }}>
                        <label style={{ fontWeight: 600 }}>Business Purpose *</label>
                        <input
                            value={form.businessPurpose}
                            onChange={(e) => updateField("businessPurpose", e.target.value)}
                            onBlur={() => markTouched("businessPurpose")}
                            placeholder='e.g., streamline intake + routing'
                            style={inputStyle("businessPurpose")}
                        />
                       <FieldError field="businessPurpose" touched={touched} requiredErrors={requiredErrors} />

                    </div>

                    <div>
                        <label style={{ fontWeight: 600 }}>Category *</label>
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
                        <FieldError field="category" touched={touched} requiredErrors={requiredErrors} />

                    </div>

                    <div>
                        <label style={{ fontWeight: 600 }}>Maturity Level *</label>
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
                        <FieldError field="maturityLevel" touched={touched} requiredErrors={requiredErrors} />

                    </div>
                </div>
                
                {/* Agencies */}
                <div>
                    <label style={{ fontWeight: 600 }}>Agencies *</label>
                    <input
                        value={form.agencies}
                        onChange={(e) => updateField("agencies", e.target.value)}
                        onBlur={() => markTouched("agencies")}
                        placeholder="e.g., DoD, NASA, DHS"
                        style={inputStyle("agencies")}
                    />
                    <FieldError field="agencies" touched={touched} requiredErrors={requiredErrors} />
                </div>

                {/* Description */}
                <div>
                    <label style={{ fontWeight: 600 }}>Description *</label>
                    <textarea
                        value={form.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        onBlur={() => markTouched("description")}
                        placeholder='Describe what this MCP server does, what problem it solves, and how it should be used.'
                        rows={6}
                        style={{
                            ...inputStyle("description"),
                            resize:"vertical",
                            fontFamily: "inherit",
                        }}
                    />
                    <FieldError field="description" touched={touched} requiredErrors={requiredErrors} />

                </div>

                
                {/* {/* Agencies */}
                {/* <div> */}
                {/*     <label style={{ fontWeight: 600 }}>Relevant Agencies *</label> */}
                {/*     <div */}
                {/*         onBlur={() => markTouched("relevantAgencies")} */}
                {/*         tabIndex={0} */}
                {/*         style={{ */}
                {/*             borderRadius: 12, */}
                {/*             border: touched.agencies && requiredErrors.agencies ? "1px solid crimson" : "1px solid #d0d0d0", */}
                {/*             padding: 12, */}
                {/*             maxHeight: 220, */}
                {/*             overflowY: 'auto', */}
                {/*             background: 'white', */}
                {/*         }} */}
                {/*     > */}
                {/*         <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap:10}}> */}
                {/*             {CFO_ACT_AGENCIES.map((a) => ( */}
                {/*                 <label key={a} style={{ display: "flex", gap:10, alignItems: "flex-start", fontSize: 14 }}><input */}
                {/*                     type="checkbox" */}
                {/*                     checked={form.agencies.includes(a)} */}
                {/*                     onChange={() => toggleAgency(a)} */}
                {/*                     style={{ marginTop: 2 }} */}
                {/*                 /> */}
                {/*                     <span>{a}</span> */}
                {/*                 </label> */}
                {/*             ))} */}
                {/*         </div> */}
                {/*     </div> */}
                {/*     <FieldError field="agencies" touched={touched} requiredErrors={requiredErrors} /> */}
                {/**/}
                {/*     <div style={{ marginTop: 8, fontSize: 13, color: "#555" }}> */}
                {/*         Selected: <b>{form.agencies.length}</b> */}
                {/*     </div> */}
                {/* </div> */}
                {/**/}


                {/* NIST attestation */}
                <div style={{
                        padding: 10,
                        borderRadius: 10,
                        border: touched.nistAttestation && requiredErrors.nistAttestation
                            ? "1px solid crimson"
                            : "1px solid transparent",
                        background:
                        touched.nistAttestation && requiredErrors.nistAttestation
                            ? "#fff5f5"
                            : "transparent",
                        }}
                >
                    <label style={{ display: "flex", gap:10, alignItems: "flex-start" }}>
                        <input
                            type="checkbox"
                            checked={form.nistAttestation}
                            onChange={(e) => updateField("nistAttestation", e.target.checked)}
                            onBlur={() => markTouched("nistAttestation")}
                            style={{ marginTop: 3 }}
                        />
                        <span style={{fontSize: 14}}>
                            I confirm this submission includes accurate metadata and has considered applicable NIST AI
                            RMF guidance federal use (MVP attestation). *
                        </span>
                    </label>
                    <FieldError field="nistAttestation" touched={touched} requiredErrors={requiredErrors} />

                </div>

                {/* Submit */}
                <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
                    <button
                        type="submit"
                        style={{
                            padding: "10px 18px",
                            borderRadius: 12,
                            border: "1px solid #111",
                            background: "#111",
                            color: "white",
                            fontWeight: 700,
                            cursor: "pointer",
                        }}
                    >
                        Submit MCP Server
                    </button>
                </div>
            </form>
        </div>
    );
}
