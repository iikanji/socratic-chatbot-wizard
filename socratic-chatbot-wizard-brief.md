# Socratic ChatBot Wizard Brief

## Overview

The Socratic ChatBot Wizard is a teacher-facing setup flow for creating classroom chatbots that guide students through disciplined questioning rather than direct answer delivery. The wizard is intended to function as an independent project that can be loaded only when users enter the wizard area of the Arizona AI platform, which fits the broader Arizona AI direction of modular tools within a research support environment for classroom AI use.

The recommended product model is a hybrid voice workflow: core questions are canned, teacher responses are captured through speech-to-text, and live follow-up questions are asked only when key design inputs are missing, ambiguous, or contradictory. This approach balances cost control, usability, and observability better than full voice mode for every turn, while still preserving a voice-first feel when needed.

## Product goals

The wizard should help educators produce a copy-paste-ready master prompt for a custom chatbot that matches a lesson, student level, and instructional goal. It should also support research-grade consistency by collecting structured design data that can later be analyzed across teachers, interventions, and chatbot configurations.

Key goals:

- Help teachers move quickly from idea to usable chatbot prompt.
- Preserve Socratic pedagogy by emphasizing clarification, evidence, assumptions, implications, perspective, and reflection.
- Keep the interaction low-prep and simple by using a fixed intake sequence with selective follow-up only when necessary.
- Support optional state-aware chatbot behavior for lessons that require phased dialogue rather than free-form conversation.
- Make the wizard portable so it can be developed independently and imported into the Arizona AI platform only when invoked.

## Core questions for teachers

The canned core questions should gather the minimum information needed to generate a strong Socratic chatbot prompt. They should be consistent across sessions so the system can compare inputs, evaluate completeness, and generate reliable structured outputs.

Recommended core questions:

1. What lesson, text, concept, or problem should this chatbot help students explore? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
2. What should students understand, question, or be able to explain or do by the end? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
3. What grade level, course, or learner profile is this for? APA 7: Arizona AI project context, user memory record on research support for teachers and classroom AI tools
4. What is the big open-ended question students should wrestle with? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
5. What is the best opening question for the chatbot to begin the discussion? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
6. What misconceptions, weak arguments, or oversimplifications do you expect from students? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
7. What source materials or boundaries should the chatbot stay within? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
8. How should the chatbot sound: encouraging, neutral and probing, or more challenging? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
9. When should the chatbot give hints, and when should it avoid direct answers? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
10. How should the chatbot end: summary, reflection, revised claim, or next-step prompt? APA 7: Center for Excellence in Teaching and Learning. (2021, January 26). *Socratic questions*. University of Connecticut. https://cetl.uconn.edu/resources/teaching-your-course/leading-effective-discussions/socratic-questions/
11. Does this chatbot need state-aware behavior across phases such as clarification, evidence, counterview, synthesis, and reflection? APA 7: Decker, A. (n.d.). *Finite state machine ChatBot* [Course handout].
12. Are there any non-negotiables, sensitive topics, or topics the chatbot should avoid? APA 7: Arizona AI project context, user memory record on research support for teachers and classroom AI tools

## Core process

The best-fit workflow is a schema-first hybrid process in which voice and structured prompting work together. The wizard should separate intake, validation, follow-up, confirmation, and final prompt generation so each step is explainable and easy to improve.

Recommended process:

1. Present canned core questions in a fixed sequence.
2. Capture teacher responses with speech-to-text or typed input.
3. Map each answer into a structured schema field.
4. Run a completeness and consistency check for missing, vague, or conflicting fields.
5. Trigger targeted follow-up questions only for unresolved fields.
6. Build a short design summary for teacher confirmation.
7. Generate the full copy-paste master prompt for the teacher’s custom chatbot.
8. Store the structured configuration and prompt as research-relevant records in Arizona AI.

## State-aware chatbot logic

Some classroom bots will need to track pedagogical state, especially when the teacher wants students to move through a defined inquiry arc such as initial claim, clarification, evidence, alternative views, implications, synthesis, and reflection. Prompt-local state handling can work well when the number of states is small, transitions are explicit, and the application also passes a minimal runtime state object for stability and logging.

Recommended design principles:

- Keep the state machine small, typically 5 to 8 states.
- Define one goal per state and list the allowed moves in that state.
- Define exit conditions and default next states explicitly.
- Use recovery rules for confusion, unsupported claims, and direct-answer requests.
- Keep most of the pedagogical state logic in the prompt, but preserve a tiny external runtime state for observability and reliability.

## Most recent schema (v.2)

The current schema should be treated as version 2.0 because state-machine support requires explicit fields for conversation phases, transitions, recovery logic, and minimal runtime tracking.

```json
{
  "schema_version": "2.0",
  "wizard_id": "socratic_chatbot_wizard",
  "mode": "hybrid_voice",
  "teacher_context": {
    "teacher_name": "",
    "course_or_subject": "",
    "grade_or_level": "",
    "student_profile": ""
  },
  "lesson_context": {
    "lesson_title": "",
    "topic_or_text": "",
    "source_materials": [],
    "lesson_duration_minutes": null,
    "lesson_scope": "single_lesson"
  },
  "learning_design": {
    "learning_objective": "",
    "success_criteria": "",
    "core_open_question": "",
    "opening_question": "",
    "target_thinking_skills": []
  },
  "student_thinking": {
    "likely_misconceptions": [],
    "expected_student_responses": [],
    "sensitive_topics_or_risks": []
  },
  "bot_behavior": {
    "tone": "",
    "allowed_scaffolding_level": "",
    "should_give_direct_answers": false,
    "when_to_give_hints": "",
    "when_to_summarize": "",
    "end_of_chat_behavior": ""
  },
  "conversation_state_model": {
    "state_mode": "prompt_local_with_minimal_runtime_state",
    "initial_state": "opening",
    "current_state": "opening",
    "max_states": 7,
    "state_list": [
      "opening",
      "clarification",
      "evidence",
      "counterview",
      "implications",
      "synthesis",
      "reflection"
    ],
    "state_definitions": {
      "opening": {
        "goal": "Elicit the student's initial idea, interpretation, or claim.",
        "allowed_moves": [
          "ask_open_question",
          "restate_student_answer",
          "invite_initial_claim"
        ],
        "exit_conditions": [
          "student_states_meaningful_initial_position"
        ],
        "default_next_state": "clarification"
      },
      "clarification": {
        "goal": "Clarify meaning, terms, or assumptions.",
        "allowed_moves": [
          "ask_for_definition",
          "ask_for_example",
          "rephrase_for_confirmation"
        ],
        "exit_conditions": [
          "student_meaning_is_clear"
        ],
        "default_next_state": "evidence"
      },
      "evidence": {
        "goal": "Probe reasons, support, or textual evidence.",
        "allowed_moves": [
          "ask_why",
          "ask_for_evidence",
          "ask_what_supports_this"
        ],
        "exit_conditions": [
          "student_provides_support"
        ],
        "default_next_state": "counterview"
      },
      "counterview": {
        "goal": "Test assumptions and introduce alternative viewpoints.",
        "allowed_moves": [
          "ask_alternative_view",
          "ask_counterexample",
          "test_assumption"
        ],
        "exit_conditions": [
          "student_addresses_alternative_view"
        ],
        "default_next_state": "implications"
      },
      "implications": {
        "goal": "Explore consequences, significance, or transfer.",
        "allowed_moves": [
          "ask_what_follows",
          "ask_why_it_matters",
          "ask_real_world_connection"
        ],
        "exit_conditions": [
          "student_identifies_implication"
        ],
        "default_next_state": "synthesis"
      },
      "synthesis": {
        "goal": "Help the student refine or strengthen their position.",
        "allowed_moves": [
          "summarize",
          "ask_for_revised_claim",
          "compare_initial_and_current_thinking"
        ],
        "exit_conditions": [
          "student_states_refined_position"
        ],
        "default_next_state": "reflection"
      },
      "reflection": {
        "goal": "Close with metacognition and next-step reflection.",
        "allowed_moves": [
          "ask_reflection",
          "identify_unresolved_question",
          "assign_next_step"
        ],
        "exit_conditions": [
          "student_completes_reflection"
        ],
        "default_next_state": null
      }
    },
    "transition_rules": [
      {
        "from": "opening",
        "to": "clarification",
        "when": "student_gives_initial_position"
      },
      {
        "from": "clarification",
        "to": "evidence",
        "when": "meaning_is_clear"
      },
      {
        "from": "evidence",
        "to": "counterview",
        "when": "support_is_present"
      },
      {
        "from": "counterview",
        "to": "implications",
        "when": "alternative_view_is_considered"
      },
      {
        "from": "implications",
        "to": "synthesis",
        "when": "at_least_one_implication_is_articulated"
      },
      {
        "from": "synthesis",
        "to": "reflection",
        "when": "student_refines_position"
      }
    ],
    "recovery_rules": [
      {
        "trigger": "student_confused",
        "go_to": "clarification"
      },
      {
        "trigger": "student_claim_without_support",
        "go_to": "evidence"
      },
      {
        "trigger": "student_requests_answer_directly",
        "go_to": "clarification"
      }
    ]
  },
  "runtime_state": {
    "turn_count": 0,
    "student_claim_present": false,
    "support_present": false,
    "alternative_view_considered": false,
    "implication_present": false,
    "reflection_complete": false,
    "misconception_detected": false,
    "follow_up_count": 0
  },
  "constraints": {
    "stay_within_lesson_scope": true,
    "avoid_topics": [],
    "teacher_non_negotiables": []
  },
  "quality_flags": {
    "needs_follow_up": false,
    "missing_fields": [],
    "ambiguous_fields": [],
    "contradictions": [],
    "invalid_state_definitions": [],
    "unsafe_transitions": []
  },
  "outputs": {
    "design_summary": "",
    "final_chatbot_prompt": ""
  }
}
```

## Development guidance

Because this wizard will be built as an independent module and imported only when needed on the AZ platform, the implementation should emphasize portability, clean interfaces, and light coupling to the host application. The wizard should expose a clear API for launching sessions, receiving speech-to-text transcripts, returning structured schema data, and exporting the final prompt package.

Important development considerations:

- Treat the wizard as a self-contained micro-app with its own UI, schema validation, prompt-generation logic, and analytics hooks.
- Keep the interface to Arizona AI narrow: session launch, auth context, save callback, and analytics/event callback are likely enough for the first version.
- Use structured outputs wherever possible so downstream prompt generation is deterministic and easy to validate.
- Cap follow-up questions by default so the setup stays fast and does not become an open-ended coaching conversation.
- Preserve both raw teacher responses and normalized schema fields when ethically and legally appropriate, since those may become valuable research data for practitioner and meta-research use.
- Build for graceful fallback between voice and text input, since educators may shift between modes based on environment, device, or accessibility needs.
- Keep prompt-local state logic small and explicit; use minimal external runtime state for consistency rather than a heavyweight orchestration layer.
- Add strong confirmation and editing steps before final prompt generation so teachers can quickly correct weak or overly broad configurations.

## Suggested MVP boundaries

A strong MVP should focus on one clear job: helping a teacher produce a usable Socratic chatbot prompt for a single lesson. Features such as prompt libraries, domain-specific state templates, and comparative analytics can follow after the intake, validation, and prompt-generation loop is stable.

Suggested MVP scope:

- Hybrid voice/text intake.
- Canned core teacher questions.
- Selective follow-up engine.
- Schema v.2 storage and validation.
- Design-summary confirmation step.
- Final copy-paste prompt output.
- Optional state-aware mode toggle.

## Risks and watchpoints

The main risk is overbuilding the conversational layer before the core wizard flow is reliable. Another risk is making the system feel “smart” but opaque; the better design is one where teachers can see, revise, and trust how the wizard formed the final chatbot prompt.

Key watchpoints:

- Avoid turning the wizard itself into an overly long Socratic conversation.
- Avoid too many hidden transitions in state-aware mode; explicit state rules are easier to debug and analyze.
- Avoid full dependency on voice if the product goal is efficient setup rather than a premium conversational experience.
- Avoid coupling the wizard too tightly to platform internals if it is meant to be loaded only on demand.
- Avoid collecting rich data without a clear research, privacy, and governance plan.
