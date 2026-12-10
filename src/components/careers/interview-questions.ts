import type { EngineeringDiscipline } from "@/lib/jobs";

export const interviewDisciplines = [
  "CAD & mechanical design",
  "Structures & FEA",
  "Aerodynamics & CFD",
  "Thermal",
  "Propulsion",
  "Avionics",
  "Guidance, navigation & control",
  "Systems engineering",
  "Test & validation",
] as const satisfies readonly EngineeringDiscipline[];

export const interviewLevels = {
  foundations: "Foundations",
  applied: "Applied",
} as const;

type InterviewDiscipline = typeof interviewDisciplines[number];
type InterviewLevel = keyof typeof interviewLevels;
type Reference = { title: string; url: string };

interface InterviewQuestion {
  id: string;
  discipline: InterviewDiscipline;
  level: InterviewLevel;
  title: string;
  scenario: string;
  skill: string;
  approach: readonly string[];
  followUp: string;
  portfolio: string;
  reference: Reference;
}

const references = {
  tolerancing: {
    title: "ASME Y14.5 · Dimensioning and tolerancing",
    url: "https://www.asme.org/codes-standards/find-codes-standards/y14-5-dimensioning-tolerancing",
  },
  configuration: {
    title: "NASA Systems Engineering Handbook · Configuration management",
    url: "https://www.nasa.gov/reference/6-5-configuration-management/",
  },
  structures: {
    title: "NASA Small Spacecraft Technology · Structures, materials, and mechanisms",
    url: "https://www.nasa.gov/smallsat-institute/sst-soa/structures-materials-and-mechanisms/",
  },
  cfd: {
    title: "NASA Glenn · CFD verification and validation tutorial",
    url: "https://www.grc.nasa.gov/www/wind/valid/tutorial/tutorial.html",
  },
  thermal: {
    title: "NASA Small Spacecraft Technology · Thermal control",
    url: "https://www.nasa.gov/smallsat-institute/sst-soa/thermal-control/",
  },
  propeller: {
    title: "NASA Glenn · Propeller thrust",
    url: "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/propeller-thrust/",
  },
  flight: {
    title: "FAA Pilot’s Handbook of Aeronautical Knowledge",
    url: "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak",
  },
  avionics: {
    title: "NASA Small Spacecraft Technology · Avionics",
    url: "https://www.nasa.gov/smallsat-institute/sst-soa/small-spacecraft-avionics/",
  },
  gnc: {
    title: "NASA Small Spacecraft Technology · Guidance, navigation, and control",
    url: "https://www.nasa.gov/smallsat-institute/sst-soa/guidance-navigation-and-control/",
  },
  systems: {
    title: "NASA Systems Engineering Handbook",
    url: "https://www.nasa.gov/reference/systems-engineering-handbook/",
  },
  test: {
    title: "NASA Goddard · General Environmental Verification Standard",
    url: "https://standards.nasa.gov/standard/GSFC/GSFC-STD-7000",
  },
} satisfies Record<string, Reference>;

export const interviewQuestions: readonly InterviewQuestion[] = [
  {
    id: "cad-bracket",
    discipline: "CAD & mechanical design",
    level: "foundations",
    title: "Two brackets fit the CAD model and fail on the bench",
    scenario: "A bracket supports a removable sensor tray in a civil aircraft cabin. The nominal assembly fits, but some manufactured parts bind at installation. How would you find out whether the locating features, hole pattern, or something else is responsible?",
    skill: "Datum selection, tolerance stack-up, and communicating design intent on a drawing.",
    approach: [
      "Observe how the parts actually locate and in which direction they bind. Compare measurements of the manufactured parts with their drawings and revisions, including coatings, burrs, and fastener clearance.",
      "Start the tolerance stack with the functional locating features. Check worst-case clearance before assuming statistical variation. Select datums that represent how the tray seats and locates, then verify that the proposed drawing controls can be manufactured and inspected.",
      "Try the fix on the measured failure cases and extremes of the allowed tolerance. Record a revision and update the inspection plan alongside the model and drawing.",
    ],
    followUp: "What changes if the tray must be swapped between several aircraft without selective fitting?",
    portfolio: "Create a two-part tray assembly with a dimensioned drawing, a short worst-case stack-up, and a sketch showing the inspection setup.",
    reference: references.tolerancing,
  },
  {
    id: "cad-configuration",
    discipline: "CAD & mechanical design",
    level: "applied",
    title: "A late connector change threatens an established CAD assembly",
    scenario: "A research aircraft instrumentation team must replace a discontinued connector. Its replacement fits inside the nominal volume, but it changes the backshell and cable exit direction. What would you review before releasing the updated assembly?",
    skill: "Interface control, parametric modeling, and release checks across mechanical and electrical teams.",
    approach: [
      "Find the released assembly and interface baseline. Document the connector change and affected models, drawings, harness drawings, assembly instructions, and parts lists.",
      "Check the tolerance envelope, mating and service access, installation sequence, cable bend radius, strain relief, and tool clearance with the harness owner. Prefer references to stable datums and controlled interface geometry when editing the model.",
      "Define physical fit and interface checks, agree on the old and new part effectivity, and review the released change with each owner.",
    ],
    followUp: "How would you handle an existing spare harness that fits the older variant only?",
    portfolio: "Make a before-and-after envelope study with a small interface change log and assembly compatibility matrix.",
    reference: references.configuration,
  },
  {
    id: "fea-singularity",
    discipline: "Structures & FEA",
    level: "foundations",
    title: "Peak stress rises every time you refine the mesh",
    scenario: "A finite-element model of a civil research instrument mount reports a growing peak stress next to a perfectly fixed edge. Displacement and strain energy change little with each mesh refinement. How would you decide which results are credible?",
    skill: "Mesh convergence, boundary-condition sensitivity, and choosing an engineering quantity of interest.",
    approach: [
      "Check mesh quality, load and reaction balance, deformed shape, and units. Locate the peak and inspect the geometry, connection, and load idealizations around it.",
      "Track stress, displacement, and reactions at specified locations over a refinement series. A peak that keeps growing at an idealized sharp feature or constraint can indicate a singularity. Compare relevant far-field quantities against a hand estimate.",
      "Represent the physical attachment, radius, and load path to the fidelity the decision needs. If local failure is the decision, model the local feature and validate the relevant failure criterion rather than reporting an unconverged peak.",
    ],
    followUp: "How would your interpretation change if the peak moved away from the fixed edge and began to converge?",
    portfolio: "Model a simple cantilever and plot tip displacement and the stress at two documented locations against mesh size.",
    reference: references.structures,
  },
  {
    id: "fea-mode-correlation",
    discipline: "Structures & FEA",
    level: "applied",
    title: "The first measured mode is lower than the model predicts",
    scenario: "A modal survey of a university instrument frame reports a first mode at 62 Hz. The corresponding mode in your model is 78 Hz. How would you investigate the difference before updating the model?",
    skill: "Test-model correlation and separating mass, stiffness, and boundary effects.",
    approach: [
      "First compare mode shapes and key measurement locations to check whether the two frequencies correspond to the same physical mode. Review the signal quality and test fixture interactions.",
      "Compare measured mass properties, attachments, fastener and joint behavior, fixture stiffness, and test orientation against the model. Check which uncertain conditions change the predicted mode and its shape.",
      "Use measured conditions to justify changes to the model. Check other modes and an independent condition before relying on the updated model.",
    ],
    followUp: "The model agrees with the first mode after an adjustment but shifts the second mode away from the test. What do you learn from that?",
    portfolio: "Compare a beam model with a simple tabletop modal measurement and document how a boundary-condition assumption affects the result.",
    reference: references.test,
  },
  {
    id: "cfd-drag-discrepancy",
    discipline: "Aerodynamics & CFD",
    level: "foundations",
    title: "CFD and the wind tunnel disagree on drag",
    scenario: "A class wind-tunnel test and simulation of the same civil glider section report nearly the same lift coefficient but noticeably different drag coefficients. What would you check before choosing a more complex flow model?",
    skill: "Matching test and simulation conditions, nondimensional quantities, and separating numerical error from model error.",
    approach: [
      "Compare Reynolds number, Mach number, angle of attack, reference area, and coordinate/sign conventions. Check facility corrections, tare loads, and dimensions of the as-tested model.",
      "Check iterative and grid convergence for drag specifically. Review near-wall resolution against the wall treatment, then look at pressure and skin-friction contributions separately.",
      "Compare the size of the disagreement with measurement and numerical uncertainty. If the mismatch persists, investigate model assumptions such as transition or separation using a condition with independent measurements.",
    ],
    followUp: "What measurements could help explain a drag discrepancy concentrated near stall?",
    portfolio: "Compare a public benchmark result with a simulation and document the test conditions, grid sensitivity, and uncertainty in one plot.",
    reference: references.cfd,
  },
  {
    id: "cfd-residual-plateau",
    discipline: "Aerodynamics & CFD",
    level: "applied",
    title: "Residuals settle while your aerodynamic result drifts",
    scenario: "A steady CFD run for a civil aircraft fairing has dropped several orders of magnitude in residuals, but its integrated force continues to drift. What evidence would you require before reporting the result?",
    skill: "Choosing convergence criteria tied to the decision and distinguishing steady from unsteady flow.",
    approach: [
      "Plot residuals, mass balance, surface-integrated forces, and a local probe through the history. Check initialization sensitivity, domain boundaries, mesh quality, and integration surface definitions.",
      "Decide whether the drift is iterative, numerical, or consistent with physically unsteady flow. If the decision calls for transient modeling, compare time-step sensitivity and confirm that enough statistically representative time is recorded.",
      "Report the force together with the convergence and uncertainty evidence. Separate code verification, numerical error on this setup, and validation against physical measurements.",
    ],
    followUp: "The average force agrees between two meshes, but the force fluctuations differ. Which conclusion depends on the quantity of interest?",
    portfolio: "Write a short convergence report that compares drag, residuals, and mass balance over several mesh levels.",
    reference: references.cfd,
  },
  {
    id: "thermal-vacuum",
    discipline: "Thermal",
    level: "foundations",
    title: "Electronics box runs hot in thermal vacuum",
    scenario: "A civilian science satellite’s electronics box runs hotter in a thermal-vacuum test than the model predicted. Adjacent panel sensors agree with the prediction. How would you separate a measurement problem from an incorrect heat path?",
    skill: "Energy balance, conductive interfaces, radiative boundaries, and test correlation.",
    approach: [
      "Confirm the test phases, power dissipated, sensor calibration, placement, and attachment. Time-align the measurements and compare both the steady temperatures and the warm-up traces.",
      "Draw the heat-flow paths from the box to the panel and chamber. Check mounting conductance, contact area, interface material, harness conduction, and radiative view assumptions. A larger box-to-panel temperature difference can point to the mounting interface or actual box power.",
      "Inspect the physical setup and prioritize sensitivities tied to measurable changes. Validate any model correction against a second power level or boundary condition.",
    ],
    followUp: "What would it suggest if the warm-up slope matched the model but the final temperature did not?",
    portfolio: "Build a small thermal-resistance model for a benign electronics enclosure. Plot the sensitivity to contact conductance and power with labeled units.",
    reference: references.thermal,
  },
  {
    id: "thermal-cold-case",
    discipline: "Thermal",
    level: "applied",
    title: "A science instrument passes its hot case and fails its cold case",
    scenario: "In a civil spacecraft thermal model, an instrument meets its upper temperature limit during science operations but cools below the survival limit after a period of safe-mode operation. What would you investigate first?",
    skill: "Transient thermal reasoning, bounding scenarios, and separating operational from survival limits.",
    approach: [
      "Verify safe-mode duration, heater and instrument power assumptions, initial conditions, and the survival limit and location. Compare cold-case temperatures over time with the assumed duty cycle and environment.",
      "Identify the cooling paths and their uncertainties. Evaluate passive and active options with both hot and cold cases in view, including power availability and credible controller or sensor failures.",
      "Document the cases that drive each decision and the margin under plausible uncertainties. Plan a test that reproduces the important heat loads and boundaries.",
    ],
    followUp: "What changes if the cold excursion lasts five minutes rather than several hours?",
    portfolio: "Build a two-node transient model for an instrument mockup and compare two duty-cycle assumptions without changing the physical design.",
    reference: references.thermal,
  },
  {
    id: "propulsion-fan-data",
    discipline: "Propulsion",
    level: "foundations",
    title: "A classroom propeller shows different thrust across two test days",
    scenario: "Two recorded bench runs of the same low-power propeller at the same measured RPM give different thrust readings. You need to explain the difference from existing logs. What would you compare first?",
    skill: "Reading thrust data in context and distinguishing environmental factors from instrument effects.",
    approach: [
      "Compare ambient pressure and temperature, freestream conditions, and the actual speed time series. Discuss how air density and inflow matter even when RPM agrees.",
      "Check propeller configuration and test geometry, the load cell calibration and tare, and any changes to blockage or recirculation. Compare using the same settled measurement intervals and a stated uncertainty.",
      "Reconcile the observed difference with the precision of the setup. Identify any missing evidence that prevents ranking the likely causes.",
    ],
    followUp: "If RPM agrees and one run reports more electrical input, does that alone establish that the propeller produced more thrust?",
    portfolio: "Write a test-data review using a classroom propeller dataset to compare repeatability under documented conditions.",
    reference: references.propeller,
  },
  {
    id: "propulsion-electrical-power",
    discipline: "Propulsion",
    level: "applied",
    title: "An electric trainer’s logs show less thrust as voltage falls",
    scenario: "You are reviewing archived telemetry from a civil electric trainer. Thrust and terminal voltage both fell during a logged test segment. Several people have attributed it to battery sag. How would you evaluate that explanation?",
    skill: "Interpreting subsystem telemetry, defining efficiency boundaries, and testing a causal hypothesis.",
    approach: [
      "Time-align voltage, current, shaft speed, thrust, commanded setting, and airspeed. Identify which data are measured and whether the segment was comparable in inflow and control state.",
      "Trace electrical input, electrical-to-mechanical conversion, and propeller behavior as distinct boundaries. Falling voltage can coincide with changing current, temperature, load, or commanded speed. Compare comparable operating points and use power and speed to test the proposed explanation.",
      "State what the data support, name plausible alternatives, and specify the missing telemetry or repeat condition that would distinguish them.",
    ],
    followUp: "How would your diagnosis change if terminal voltage dropped but the logged shaft speed remained steady?",
    portfolio: "Draw an energy-flow diagram and annotate a synthetic drive dataset with which variables are measured and which require assumptions.",
    reference: references.flight,
  },
  {
    id: "avionics-sensor-reset",
    discipline: "Avionics",
    level: "foundations",
    title: "A science sensor resets when a heater turns on",
    scenario: "On a bench model of a civil science payload, the data logger sometimes restarts when a heater is enabled. Where would you start, and what would distinguish a power issue from a communications issue?",
    skill: "Fault isolation across power, grounding, sensor buses, and firmware.",
    approach: [
      "Confirm the observed reset and expected sequence. Correlate boot reason, bus errors, heater command, and power measurements on a common time base.",
      "Compare supply behavior at the logger and source, since cable or grounding effects may differ. Look for a reset cause or brownout event, and compare with an equivalent non-heater communication condition if available.",
      "Change one test variable at a time within the approved bench configuration. Record the suspected failure mode, evidence that rules out alternatives, and a regression test for the fix.",
    ],
    followUp: "The reset occurs only with a longer harness. What evidence would distinguish a supply transient from a signal-integrity issue?",
    portfolio: "Use a simulated system to write a fault tree and log-correlation report for an intermittent reset.",
    reference: references.avionics,
  },
  {
    id: "avionics-telemetry-gap",
    discipline: "Avionics",
    level: "applied",
    title: "A telemetry gap appears during file transfer",
    scenario: "A civil spacecraft simulator loses some housekeeping samples during a high-volume file transfer. The producer still reports a regular cadence. How would you locate where the samples disappeared?",
    skill: "Data-path tracing, time bases, throughput, and prioritization under load.",
    approach: [
      "Trace timestamps and sequence counters from device acquisition through buffering, serialization, transport, and display. Find the first point where a counter, packet, or decode result differs.",
      "Check whether the events are truly dropped or arrive late or out of order. Use queue depth, drop counters, sampled task timing, and channel utilization to distinguish scheduling, buffer, transport, and display issues.",
      "Write a test that repeats the load with known housekeeping cadence and acceptance limits for data loss and latency. Record which measurements established the bottleneck.",
    ],
    followUp: "If every packet eventually arrives, when could the behavior still violate the requirement?",
    portfolio: "Model a two-stream queue with a bursty producer and plot sample latency and drops against a stated requirement.",
    reference: references.avionics,
  },
  {
    id: "gnc-frame-timing",
    discipline: "Guidance, navigation & control",
    level: "foundations",
    title: "An observatory camera reports a consistent pointing offset",
    scenario: "A classroom observatory camera model reports near-zero error at rest and a consistent pointing offset while slowly panning. How would you tell whether a reference-frame mistake, a bias, or timestamp skew caused it?",
    skill: "Coordinate frames, measurement timing, and hypothesis-driven debugging.",
    approach: [
      "Draw the relevant reference frames and label the sign and units of reported angles. Verify transformation direction and conventions using stationary poses with independently known orientations.",
      "Compare the error against speed and direction. A sign-changing offset that grows with angular rate can indicate timing mismatch. A repeatable static offset points toward calibration or a fixed transform. Check timestamp time bases and buffering before drawing a conclusion.",
      "Use an independent reference motion or recorded replay to isolate each effect. Preserve raw and transformed signals so the diagnosis is reproducible.",
    ],
    followUp: "If reversing the pan reverses only half the offset, what combination of effects could explain that?",
    portfolio: "Build a recorded-data demo that plots angular error before and after aligning two timestamped signals.",
    reference: references.gnc,
  },
  {
    id: "gnc-observation-dropout",
    discipline: "Guidance, navigation & control",
    level: "applied",
    title: "A science camera estimator becomes overconfident during a dropout",
    scenario: "A simulated civil observatory stops getting periodic external attitude observations. Its estimated uncertainty remains flat even as replayed ground truth diverges. What would you inspect before changing filter parameters?",
    skill: "State-estimation assumptions, uncertainty consistency, and evidence from simulated sensor faults.",
    approach: [
      "Verify that the dropout is recognized and that stale observations are marked appropriately. Inspect propagation and update logs, timestamps, and uncertainty in the reported frame.",
      "Confirm that the propagation accounts for unobserved uncertainty and the behavior of any bias states. Compare prediction error and uncertainty across several dropout durations and directions, including when observations return.",
      "Use a known-reference simulation to test the hypothesis. Document where the model is inconsistent and how the system should report degraded confidence to its consumers.",
    ],
    followUp: "What would you look for if reported uncertainty grows during the dropout but the estimate still jumps when observations return?",
    portfolio: "Compare model error and stated uncertainty through a simulated missing-observation interval and summarize where confidence is misleading.",
    reference: references.gnc,
  },
  {
    id: "systems-verifiable-requirement",
    discipline: "Systems engineering",
    level: "foundations",
    title: "Turn “start quickly” into a verifiable requirement",
    scenario: "A team building a civil science instrument says it should ‘start quickly’ after power is applied. What questions would you ask, and how would you turn the answers into something a test engineer can verify?",
    skill: "Requirements decomposition, measurable acceptance criteria, and verification planning.",
    approach: [
      "Define the stakeholder’s operational need, starting event, completion event, operating conditions, and acceptable threshold. Clarify whether first valid data or readiness to accept a command is the end condition.",
      "Write a measurable requirement with units and scope. Record its source, responsibilities, interface assumptions, and dependencies on other subsystems.",
      "Specify a verification method, instrumentation, representative worst conditions, and pass criteria. Trace the verified requirement back to the operational need.",
    ],
    followUp: "How would you handle a warm restart with retained state versus a cold start at the operating temperature limit?",
    portfolio: "Write a short requirements and verification matrix for a civil environmental sensor, including start-up and data-quality requirements.",
    reference: references.systems,
  },
  {
    id: "systems-late-interface-change",
    discipline: "Systems engineering",
    level: "applied",
    title: "A detector change cuts volume and raises power",
    scenario: "An instrument team proposes a smaller replacement detector for a civilian observation satellite. The alternative draws more peak power and changes its data format. How would you lead the trade review?",
    skill: "Cross-subsystem impact assessment, explicit trade criteria, and disciplined change control.",
    approach: [
      "Confirm which requirements and operational scenarios motivate the change. Update the interface map and have each affected lead assess peak and average power, thermal loads, data format, downstream processing, and verification impacts.",
      "Compare feasible options using documented criteria and margins. Capture uncertainty, integration schedule, and risk retirement needed before commitment. Check whether the higher peak coincides with other loads.",
      "Document the decision and its conditions, owners, affected budgets, interface changes, and re-verification scope. Capture what data would cause the team to revisit the decision.",
    ],
    followUp: "How would you present a trade result if power margin depends on an unverified operational assumption?",
    portfolio: "Create a two-option trade matrix and a change-impact map for a science instrument interface update.",
    reference: references.systems,
  },
  {
    id: "test-intermittent-sensor",
    discipline: "Test & validation",
    level: "foundations",
    title: "An environmental test records one intermittent sensor dropout",
    scenario: "A science instrument’s environmental test log shows a single sensor dropout at one point in a test run. Readings recover immediately. How would you document and investigate the anomaly?",
    skill: "Anomaly capture, test configuration control, and evidence-based retest planning.",
    approach: [
      "Preserve raw data, timestamps, test setup, hardware and software revisions, and a reproducible record of the event. Check whether a pre-agreed stop or pause criterion applies.",
      "Correlate environmental channels and instrument status around the event. Check measurement-chain issues such as connectors or acquisition software alongside genuine instrument faults.",
      "Agree on a targeted reproduction or follow-up with the responsible engineer. Record the disposition, any retest criteria, and the evidence required to close the anomaly.",
    ],
    followUp: "The issue only appears in the test lab. What would help you distinguish a fixture effect from a product fault?",
    portfolio: "Write an anomaly report for synthetic test data, including a bounded retest plan and objective closure criteria.",
    reference: references.test,
  },
  {
    id: "test-near-limit-repeatability",
    discipline: "Test & validation",
    level: "applied",
    title: "Repeated readings straddle the acceptance limit",
    scenario: "Three valid runs of a civil instrument sensitivity test return 0.98, 1.01, and 1.02 against a minimum requirement of 1.00 in normalized units. How would you decide what the evidence says?",
    skill: "Measurement uncertainty, traceable acceptance rules, and avoiding biased retesting.",
    approach: [
      "Find the pre-agreed acceptance rule, including applicability to individual runs, treatment of uncertainty, and retest criteria. Preserve and report all runs and their configurations.",
      "Check calibration, repeatability, setup and environmental differences, and any systematic uncertainty. Determine whether the measurement process can resolve the margin needed to make a defensible disposition.",
      "Escalate an ambiguous disposition with the measured spread, uncertainty, and proposed means to resolve it. Avoid selecting only favorable outcomes or changing the acceptance rule after seeing the results.",
    ],
    followUp: "What changes if the three runs came from different instruments instead of one repeated measurement?",
    portfolio: "Create a short acceptance report that separates measurement spread from product variability and states the decision rule explicitly.",
    reference: references.test,
  },
];
