import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import styles from "./security_review.module.css";

const NIST_QUESTIONS = [
    {
        key: "nistQ1",
        category: "MAP",
        label: "What type of data does this MCP server process? (including confidentiality levels and clearance)",
    },
    {
        key: "nistQ2",
        category: "MAP",
        label: "What are the intended users or systems that will be interacting with this MCP?",
    },
    {
        key: "nistQ3",
        category: "MEASURE",
        label: "Has this MCP undergone any security testing or vulnerability assessment?",
    },
    {
        key: "nistQ4",
        category: "GOVERN",
        label: "What internal guidelines and review process were used prior to submission?",
    },
    {
        key: "nistQ5",
        category: "MANAGE",
        label: "Is there a process for revoking or flagging this MCP if risks are discovered?",
    },
];

export default function SecurityReview() {
    const {id} = useParams();
    const navigate = useNavigate();

    const [mcpName, setMcpName] = useState("");
    const [loadingMcp, setLoadingMcp] = useState(true);

    const [reviewerName, setReviewerName] = useState("");
    const [reviewerAgency, setReviewerAgency] = useState("");
    const [nistQ1, setNistQ1] = useState("");
    const [nistQ2, setNistQ2] = useState("");
    const [nistQ3, setNistQ3] = useState("");
    const [nistQ4, setNistQ4] = useState("");
    const [nistQ5, setNistQ5] = useState("");
    const [additionalComments, setAdditionalComments] = useState("");
    const [reasonForDecision, setReasonForDecision] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const nistValues = {nistQ1, nistQ2, nistQ3, nistQ4, nistQ5};
    const nistSetters = {nistQ1: setNistQ1, nistQ2: setNistQ2, nistQ3: setNistQ3, nistQ4: setNistQ4, nistQ5: setNistQ5};

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`http://localhost:8000/api/mcp-submissions/?role=security_reviewer`);
                if (!res.ok) throw new Error(`API error: ${res.status}`);
                const data = await res.json();
                const match = data.find((m) => String(m.id) === String(id));
                if (!match) throw new Error("MCP not found.");
                setMcpName(match.name);
            } catch (e) {
                setError(e?.message || "Failed to load MCP.");
            } finally {
                setLoadingMcp(false);
            }
        };
        load();
    }, [id]);

    const validate = () => {
        if (!reviewerName.trim()) return "Reviewer Name is required.";
        if (!reviewerAgency.trim()) return "Reviewer Agency is required.";
        for (const q of NIST_QUESTIONS) {
            if (!nistValues[q.key].trim()) return `NIST ${q.category} answer is required.`;
        }
        if (!reasonForDecision.trim()) return "Reason for Decision is required.";
        return null;
    };

    const handleSubmit = async (decision) => {
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            const reviewRes = await fetch("http://localhost:8000/api/security-reviews/", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    mcp_id: parseInt(id),
                    reviewer_name: reviewerName,
                    reviewer_agency: reviewerAgency,
                    nist_map_data_types: nistQ1,
                    nist_map_intended_users: nistQ2,
                    nist_measure_security_testing: nistQ3,
                    nist_govern_guidelines: nistQ4,
                    nist_manage_revocation: nistQ5,
                    additional_comments: additionalComments,
                    reason_for_decision: reasonForDecision,
                    decision,
                }),
            });
            if (!reviewRes.ok) throw new Error(`Failed to submit review: ${reviewRes.status}`);

            const statusRes = await fetch(
                `http://localhost:8000/api/mcp-submissions/${id}/status?status=${decision}`,
                {method: "PATCH"}
            );
            if (!statusRes.ok) throw new Error(`Failed to update status: ${statusRes.status}`);

            navigate(`/mcp/${id}`);
        } catch (e) {
            setError(e?.message || "Submission failed.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingMcp) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>Loading...</div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.heroCard}>
                <div className={styles.heroInner}>

                    <h1 className={styles.heroTitle}>
                        Security <span className={styles.heroAccent}>Review</span>
                    </h1>

                    <p className={styles.heroSubtitle}>
                        Evaluate MCP submissions for risk, governance, and approval readiness.
                    </p>
                </div>
            </div>

            <div className={styles.container}>
                <div className={styles.card}>
                    <div className={styles.header}>
                        <h2 className={styles.title}>Security Review Form</h2>
                        {mcpName && (
                            <p className={styles.mcpName}>
                                Reviewing: <strong>{mcpName}</strong>
                            </p>
                        )}
                    </div>

                    {error && <div className={styles.alertError}>{error}</div>}

                    <div className={styles.section}>
                        <div className={styles.field}>
                            <label className={styles.label}>
                                Reviewer Name <span className={styles.required}>*</span>
                            </label>
                            <input
                                className={styles.input}
                                type="text"
                                value={reviewerName}
                                onChange={(e) => setReviewerName(e.target.value)}
                                placeholder="Full name"
                            />
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}>
                                Reviewer Agency <span className={styles.required}>*</span>
                            </label>
                            <input
                                className={styles.input}
                                type="text"
                                value={reviewerAgency}
                                onChange={(e) => setReviewerAgency(e.target.value)}
                                placeholder="Agency name"
                            />
                        </div>
                    </div>

                    <div className={styles.nistSection}>
                        <h2 className={styles.sectionTitle}>NIST AI RMF Assessment</h2>
                        {NIST_QUESTIONS.map((q) => (
                            <div className={styles.field} key={q.key}>
                                <label className={styles.label}>
                                    <span className={styles.nistCategory}>{q.category}</span> — {q.label}
                                    <span className={styles.required}>*</span>
                                </label>
                                <textarea
                                    className={styles.textarea}
                                    rows={4}
                                    value={nistValues[q.key]}
                                    onChange={(e) => nistSetters[q.key](e.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    <div className={styles.section}>
                        <div className={styles.field}>
                            <label className={styles.label}>
                                Additional Comments <span className={styles.optional}>(optional)</span>
                            </label>
                            <textarea
                                className={styles.textarea}
                                rows={3}
                                value={additionalComments}
                                onChange={(e) => setAdditionalComments(e.target.value)}
                            />
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}>
                                Reason for Decision <span className={styles.required}>*</span>
                            </label>
                            <textarea
                                className={styles.textarea}
                                rows={4}
                                value={reasonForDecision}
                                onChange={(e) => setReasonForDecision(e.target.value)}
                                placeholder="Explain the rationale for your approval or rejection"
                            />
                        </div>
                    </div>

                    <div className={styles.buttonRow}>
                        <Button variant="secondary" onClick={() => navigate(-1)} disabled={submitting}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={() => handleSubmit("rejected")} disabled={submitting}>
                            {submitting ? "Submitting..." : "Reject"}
                        </Button>
                        <Button variant="success" onClick={() => handleSubmit("approved")} disabled={submitting}>
                            {submitting ? "Submitting..." : "Approve"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}