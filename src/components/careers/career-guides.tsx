"use client";

import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { useRef, useState } from "react";

import { interviewDisciplines, interviewLevels, interviewQuestions } from "./interview-questions";
import styles from "./interview-prep.module.css";

export function CareerGuides() {
  const [discipline, setDiscipline] = useState("");
  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  const searchField = useRef<HTMLInputElement>(null);
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = interviewQuestions.filter((question) => {
    const content = `${question.title} ${question.scenario} ${question.skill} ${question.discipline}`.toLowerCase();
    return (!discipline || question.discipline === discipline)
      && (!level || question.level === level)
      && terms.every((term) => content.includes(term));
  });

  function reset() {
    setDiscipline("");
    setLevel("");
    setSearch("");
    searchField.current?.focus();
  }

  return (
    <section id="interview-prep" className={styles.section} tabIndex={-1} aria-labelledby="interview-prep-heading">
      <header className={styles.heading}>
        <h2 id="interview-prep-heading">Interview Prep</h2>
        <p>Original aerospace engineering scenarios. Work through the question before revealing an answer approach.</p>
      </header>
      <div className={styles.filters} role="group" aria-label="Interview question filters">
        <label>
          Search questions
          <span className={styles.search}>
            <Search size={15} aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} ref={searchField} type="search" placeholder="e.g. mesh, datums, heat flow" />
          </span>
        </label>
        <label>
          Discipline
          <select value={discipline} onChange={(event) => setDiscipline(event.target.value)}>
            <option value="">All disciplines</option>
            {interviewDisciplines.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Level
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="">All levels</option>
            {Object.entries(interviewLevels).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.resultsBar}>
        <p role="status">{filtered.length} {filtered.length === 1 ? "question" : "questions"}</p>
        {(discipline || level || search) && <button type="button" onClick={reset}>Reset filters</button>}
      </div>
      {filtered.length ? (
        <ul className={styles.questions} role="list">
          {filtered.map((question) => (
            <li key={question.id}>
              <details className={styles.question}>
                <summary>
                  <span className={styles.topic}>{question.discipline}</span>
                  <span className={styles.title}>{question.title}</span>
                  <span className={styles.level}>{interviewLevels[question.level]}</span>
                  <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
                </summary>
                <div className={styles.questionBody}>
                  <p>{question.scenario}</p>
                  <p className={styles.skill}><strong>What this tests</strong> {question.skill}</p>
                  <details className={styles.answer}>
                    <summary>
                      <ChevronDown size={14} aria-hidden="true" className={styles.chevron} />
                      Show answer approach
                    </summary>
                    <div className={styles.answerBody}>
                      <ol>
                        {question.approach.map((step) => <li key={step}>{step}</li>)}
                      </ol>
                      <dl>
                        <div><dt>Follow-up</dt><dd>{question.followUp}</dd></div>
                        <div><dt>Portfolio exercise</dt><dd>{question.portfolio}</dd></div>
                      </dl>
                      <a href={question.reference.url}>
                        {question.reference.title} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </details>
                </div>
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No questions match these filters. Try a different keyword or discipline.</p>
      )}
    </section>
  );
}
