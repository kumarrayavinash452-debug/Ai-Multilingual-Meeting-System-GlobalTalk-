# Requirements Document

## Introduction

Connecto AI is an AI-powered multilingual meeting platform that removes language barriers during live video meetings. Each participant independently selects a preferred language; the platform automatically converts every spoken word into every other participant's chosen language in real time using a fully local, open-source AI stack (Faster Whisper for speech-to-text, NLLB-200 Distilled for translation, Piper TTS for speech synthesis, Phi-3 Mini for AI assistance).

The platform's core innovation is **Perspective Language Switching**: when a viewer clicks on a participant panel, the active audio stream switches to the translated version in that participant's chosen language — making every attendee feel like the whole meeting is happening in their language.

The system is built on Next.js 15 (App Router) + TypeScript + Tailwind CSS on the frontend, FastAPI + async SQLAlchemy + PostgreSQL on the backend, WebRTC + WebSocket for real-time communication, Redis for caching, and Docker for deployment.

---

## Glossary

- **Platform**: The full Connecto AI application — frontend, backend, and AI pipeline together.
- **Meeting**: A scheduled or ad-hoc video call session with a unique identifier, host, and one or more participants.
- **Host**: The participant who creates a meeting and holds elevated session control.
- **Participant**: Any user attending a meeting, including the Host.
- **Guest**: A Participant who joins via invite link without a registered account.
- **Active_Panel**: The large, primary video tile currently shown in the meeting UI.
- **Participant_Panel**: A smaller secondary video tile representing one non-active Participant.
- **Perspective_Language**: The language currently associated with the Active_Panel's Participant.
- **Language_Preference**: The language a Participant has selected for their own speech output.
- **STT_Engine**: The Faster Whisper speech-to-text model running on the backend.
- **Translation_Engine**: The NLLB-200 Distilled translation model running on the backend.
- **TTS_Engine**: The Piper TTS text-to-speech model running on the backend.
- **AI_Assistant**: The Phi-3 Mini language model used for meeting notes, summaries, and action items.
- **Translation_Cache**: A Redis-backed store keyed by (utterance_hash, source_language, target_language) that holds pre-generated audio segments to avoid redundant inference.
- **Utterance**: A single continuous speech segment produced by one Participant between silences.
- **Audio_Stream**: The outgoing audio track of a Participant transmitted over WebRTC.
- **Translated_Audio_Segment**: A TTS-synthesised audio clip for one Utterance in a specific target language.
- **Late_Join_Recovery**: The AI-generated briefing delivered to a Participant who joins after the meeting has started.
- **Action_Item**: A task extracted from meeting transcript with an Owner, description, and optional Deadline.
- **Meeting_Summary**: An AI-generated structured document capturing key decisions and discussion points for a completed meeting.
- **Live_Notes**: A continuously updated AI-generated transcript and annotation visible during the meeting.
- **Invite_Link**: A URL containing the meeting identifier that allows a recipient to join a specific meeting.
- **WebRTC_Peer**: A browser-side WebRTC peer connection managed by the frontend.
- **Signalling_Server**: The backend WebSocket endpoint that mediates WebRTC offer/answer/ICE exchange.
- **TURN_Server**: A relay server used when direct peer-to-peer WebRTC connections cannot be established.
- **JWT**: A JSON Web Token used for authenticating API and WebSocket requests.
- **Redis**: The in-process caching and pub/sub layer used for Translation_Cache and real-time event distribution.

---

## Requirements

### Requirement 1: User Registration and Authentication

**User Story:** As a new user, I want to create an account and sign in, so that my meetings and preferences are saved and secure.

#### Acceptance Criteria

1. THE Platform SHALL accept registration requests containing a unique email address, a display name, and a password of at least 8 characters.
2. WHEN a registration request is received with a duplicate email address, THE Platform SHALL return a 409 Conflict response with a human-readable error message.
3. WHEN a valid registration request is received, THE Platform SHALL store the user record with the password hashed using bcrypt (cost factor ≥ 12) and SHALL NOT store the plaintext password.
4. WHEN a user submits valid credentials, THE Platform SHALL issue a signed JWT access token with an expiry of 60 minutes and a refresh token with an expiry of 7 days.
5. WHEN a JWT access token has expired, THE Platform SHALL accept a valid refresh token to issue a new access token without requiring the user to re-enter credentials.
6. WHEN a request is received with a missing, malformed, or expired JWT, THE Platform SHALL return a 401 Unauthorized response.
7. THE Platform SHALL support Guest access: WHEN a user follows an Invite_Link without an account, THE Platform SHALL allow the user to join the meeting after entering a display name, issuing a short-lived session token valid only for that meeting.

---

### Requirement 2: Meeting Creation

**User Story:** As a Host, I want to create a meeting and receive an invite link, so that I can invite participants to join.

#### Acceptance Criteria

1. WHEN an authenticated user submits a meeting creation request with an optional title and optional scheduled start time, THE Platform SHALL create a Meeting record and return a unique Meeting identifier and Invite_Link.
2. THE Platform SHALL generate Meeting identifiers that are globally unique and not sequentially guessable (UUID v4 or equivalent).
3. WHEN a meeting is created, THE Platform SHALL assign the creating user as the Host with elevated session control.
4. THE Platform SHALL allow the Host to specify a list of invitee email addresses at creation time; WHEN invitees are specified, THE Platform SHALL send each invitee an email containing the Invite_Link.
5. THE Invite_Link SHALL remain valid until the meeting ends or the Host explicitly invalidates it.
6. WHEN the Host invalidates an Invite_Link, THE Platform SHALL reject all subsequent join attempts using that link with a 403 Forbidden response.

---

### Requirement 3: Meeting Lobby and Join Flow

**User Story:** As a Participant, I want to preview my camera and microphone before joining, so that I can ensure my setup is correct and choose my language before entering.

#### Acceptance Criteria

1. WHEN a user navigates to an Invite_Link, THE Platform SHALL display a pre-join lobby screen showing a local camera preview, microphone level indicator, device selector controls, and a Language_Preference selector.
2. THE Language_Preference selector SHALL offer exactly the following options: English, Hindi, Chinese, Japanese, French, German, Spanish.
3. WHEN a user selects a Language_Preference in the lobby, THE Platform SHALL persist that selection as the default for future meetings for authenticated users.
4. WHEN a user activates the "Join Meeting" control in the lobby, THE Platform SHALL establish the WebRTC_Peer connection and admit the user to the live meeting session.
5. IF a meeting has already ended when a user follows an Invite_Link, THEN THE Platform SHALL display a message indicating the meeting has ended and SHALL NOT allow the user to join.
6. IF a meeting has not yet started (scheduled future time) when a user follows an Invite_Link, THEN THE Platform SHALL display the scheduled start time and a countdown, and SHALL admit the user automatically when the meeting starts.

---

### Requirement 4: Live Video and Audio

**User Story:** As a Participant, I want to see and hear all other participants in real time, so that the meeting feels like a natural conversation.

#### Acceptance Criteria

1. THE Platform SHALL establish WebRTC peer-to-peer connections between Participants using a Signalling_Server for offer/answer/ICE exchange over WebSocket.
2. WHEN a direct peer-to-peer connection cannot be established due to network topology, THE Platform SHALL relay media through a TURN_Server.
3. THE Platform SHALL transmit video at a minimum resolution of 480p at 24 fps per Participant under normal network conditions.
4. WHEN a Participant's available bandwidth drops below a threshold, THE Platform SHALL adaptively reduce video resolution or frame rate to maintain audio continuity.
5. THE Platform SHALL support simultaneous audio and video tracks for up to 10 Participants in a single meeting.
6. WHEN a Participant mutes their microphone, THE Platform SHALL immediately cease transmitting that Participant's Audio_Stream to all other Participants.
7. WHEN a Participant disables their camera, THE Platform SHALL replace the video track with an avatar or initials placeholder tile in all other Participants' views.
8. THE Platform SHALL display a real-time audio level indicator on each Participant_Panel to show who is speaking.

---

### Requirement 5: Dynamic Panel System

**User Story:** As a Participant, I want to manage my view of the meeting with a large active panel and smaller participant panels, so that I can focus on whoever I want to see.

#### Acceptance Criteria

1. THE Meeting_UI SHALL display exactly one Active_Panel occupying the majority of the viewport and zero or more Participant_Panels displayed in a sidebar or filmstrip arrangement.
2. WHEN a Participant clicks a Participant_Panel, THE Meeting_UI SHALL swap that Participant_Panel into the Active_Panel position and move the previously active Participant to a Participant_Panel.
3. THE Meeting_UI SHALL automatically place the most recently speaking Participant in the Active_Panel WHEN no manual panel selection has been made in the last 5 seconds.
4. THE Meeting_UI SHALL update the Participant_Panel list in real time as Participants join or leave the meeting, without requiring a page reload.
5. WHILE a Participant_Panel is in the Active_Panel position, THE Meeting_UI SHALL display the Participant's display name and Language_Preference flag or label on the Active_Panel.
6. WHEN only one Participant is in the meeting, THE Meeting_UI SHALL display that Participant's video in the Active_Panel with no Participant_Panels visible.

---

### Requirement 6: Language Selection During Meeting

**User Story:** As a Participant, I want to change my preferred language during a meeting, so that I can switch languages without leaving the session.

#### Acceptance Criteria

1. THE Meeting_UI SHALL display a Language_Preference selector accessible from within the active meeting session without interrupting the audio or video stream.
2. WHEN a Participant changes their Language_Preference during a meeting, THE Platform SHALL apply the new preference to all subsequent Translated_Audio_Segments delivered to that Participant within 2 seconds of the change.
3. THE Platform SHALL broadcast each Participant's current Language_Preference to all other Participants so that Participant_Panels can display language indicators.
4. WHEN a Participant changes their Language_Preference, THE Platform SHALL NOT interrupt the audio or video streams of any other Participant.

---

### Requirement 7: Speech-to-Text Transcription

**User Story:** As the Platform, I want to transcribe every participant's speech in real time, so that translations and AI features can operate on accurate text.

#### Acceptance Criteria

1. THE STT_Engine SHALL transcribe each Utterance from the Audio_Stream of every Participant in the Participant's source language.
2. WHEN an Audio_Stream segment is received, THE STT_Engine SHALL produce a transcript for that Utterance within 800 milliseconds of the utterance ending under nominal server load.
3. THE STT_Engine SHALL achieve a Word Error Rate of 15% or less on clear English speech at 16 kHz sample rate.
4. WHEN no speech is detected in an Audio_Stream for 1.5 seconds, THE STT_Engine SHALL treat the preceding audio as a completed Utterance and finalise the transcript.
5. THE Platform SHALL associate each transcript segment with the originating Participant identifier, a timestamp, and the detected source language.
6. IF the STT_Engine cannot determine the source language with confidence ≥ 0.6, THEN THE Platform SHALL fall back to the Participant's declared Language_Preference as the source language.

---

### Requirement 8: Real-Time Translation

**User Story:** As a Participant, I want every speaker's words translated into my language, so that I can follow the conversation without knowing other languages.

#### Acceptance Criteria

1. WHEN a finalised transcript is available for an Utterance, THE Translation_Engine SHALL produce translations of that Utterance into every Language_Preference currently active among meeting Participants.
2. THE Translation_Engine SHALL support translation between all pairs drawn from the supported language set: English, Hindi, Chinese, Japanese, French, German, Spanish.
3. THE Translation_Engine SHALL produce a translation for each target language within 500 milliseconds of receiving the source transcript under nominal server load.
4. WHEN a translation for a given (utterance_hash, source_language, target_language) triple already exists in the Translation_Cache, THE Platform SHALL use the cached translation and SHALL NOT invoke the Translation_Engine again for that triple.
5. THE Translation_Cache SHALL store translated text and synthesised audio keyed by (utterance_hash, source_language, target_language) with a TTL of 24 hours.
6. WHEN a new Participant joins and selects a Language_Preference not previously active in the meeting, THE Platform SHALL begin generating translations into that language for all subsequent Utterances.

---

### Requirement 9: Text-to-Speech Synthesis

**User Story:** As a Participant, I want to hear a natural-sounding voice speaking translated speech, so that the meeting feels fluid rather than subtitle-based.

#### Acceptance Criteria

1. WHEN a translation text is available for a target language, THE TTS_Engine SHALL synthesise an audio clip for that translation in the target language.
2. THE TTS_Engine SHALL complete audio synthesis for an Utterance within 600 milliseconds of receiving the translated text under nominal server load.
3. THE TTS_Engine SHALL produce audio at a sample rate of 22050 Hz or higher in a format compatible with browser audio playback (WAV or MP3).
4. THE Platform SHALL stream synthesised audio to each Participant's browser as soon as synthesis is complete, without waiting for all target-language versions to be ready.
5. WHEN a Translated_Audio_Segment is already present in the Translation_Cache, THE TTS_Engine SHALL NOT re-synthesise it; the cached audio SHALL be served directly.
6. THE TTS_Engine SHALL support distinct voice profiles for each of the seven supported languages so that synthesised speech sounds natural in the target language.

---

### Requirement 10: Perspective Language Switching

**User Story:** As a Participant, I want the meeting audio to automatically switch to the language of whoever I'm looking at, so that I experience the conversation from that person's language perspective.

#### Acceptance Criteria

1. WHEN a Participant selects a Participant_Panel (swapping it into the Active_Panel), THE Meeting_UI SHALL switch the active translated audio stream to the Translated_Audio_Segment in the Active_Panel Participant's Language_Preference.
2. THE audio stream switch described in criterion 1 SHALL complete within 300 milliseconds of the panel swap gesture.
3. WHEN the Active_Panel Participant speaks, THE Meeting_UI SHALL play the audio in the Active_Panel Participant's Language_Preference for the viewing Participant.
4. WHEN a speaking Participant is NOT in the Active_Panel, THE Meeting_UI SHALL play that speaker's audio in the viewing Participant's own Language_Preference.
5. THE Platform SHALL generate Translated_Audio_Segments for all language combinations present in the meeting; WHEN the same Utterance is requested in a language already cached, THE Platform SHALL serve from the Translation_Cache.
6. WHEN a Participant's Language_Preference changes during a meeting, THE Meeting_UI SHALL immediately use the updated preference for all subsequent Perspective Language Switching decisions for that Participant's panel.

---

### Requirement 11: AI Assistant — Live Notes

**User Story:** As a Participant, I want real-time AI-generated notes during the meeting, so that I can stay focused on the conversation without manually taking notes.

#### Acceptance Criteria

1. THE AI_Assistant SHALL continuously process the meeting transcript and produce Live_Notes visible to all Participants in a collapsible side panel during the meeting.
2. WHEN a new finalised transcript segment is available, THE AI_Assistant SHALL update the Live_Notes within 3 seconds.
3. THE Live_Notes SHALL include speaker attribution, showing the display name of the Participant who made each statement.
4. THE Live_Notes SHALL be rendered in the viewing Participant's own Language_Preference.
5. WHEN a Participant collapses the Live_Notes panel, THE Platform SHALL continue generating notes in the background and SHALL display a badge indicating the number of new entries since collapse.

---

### Requirement 12: AI Assistant — Meeting Summary

**User Story:** As a Participant, I want an AI-generated summary after the meeting ends, so that I can quickly recall what was decided without reviewing the full transcript.

#### Acceptance Criteria

1. WHEN a meeting ends, THE AI_Assistant SHALL automatically generate a Meeting_Summary from the full meeting transcript within 2 minutes of the session closing.
2. THE Meeting_Summary SHALL contain: a title, the meeting date and duration, a list of key discussion points (minimum 3 if applicable), a list of decisions made, and a list of Action_Items.
3. THE Meeting_Summary SHALL be accessible to all authenticated Participants who attended the meeting through their meeting history page.
4. THE Platform SHALL store Meeting_Summary records in PostgreSQL associated with the Meeting identifier.
5. WHEN a Participant requests their Meeting_Summary, THE Platform SHALL return it in the Participant's stored Language_Preference.

---

### Requirement 13: AI Assistant — Action Item Extraction

**User Story:** As a Participant, I want the AI to automatically identify tasks assigned during the meeting, so that nothing falls through the cracks.

#### Acceptance Criteria

1. THE AI_Assistant SHALL extract Action_Items from meeting transcripts by identifying statements that assign a task to a named person with an implied or explicit deadline.
2. WHEN an Action_Item is extracted, THE AI_Assistant SHALL populate three fields: Owner (the Participant's display name), Task (a concise description of the action), and Deadline (ISO 8601 date string or "unspecified" if no deadline is stated).
3. THE Platform SHALL display extracted Action_Items in the Live_Notes panel as they are detected, and SHALL include them in the Meeting_Summary.
4. THE AI_Assistant SHALL achieve a precision of ≥ 0.80 on action item extraction measured against a labelled test set of 50 representative meeting transcript segments.
5. WHEN the same statement produces duplicate Action_Items (e.g., the AI_Assistant processes overlapping transcript windows), THE Platform SHALL deduplicate Action_Items by (Owner, Task) before storage.

---

### Requirement 14: Meeting Search

**User Story:** As a user, I want to search my past meetings by keyword, so that I can quickly locate specific discussions or decisions.

#### Acceptance Criteria

1. THE Platform SHALL provide a meeting search interface that accepts a free-text query and returns matching past meetings for the authenticated user.
2. WHEN a search query is submitted, THE Platform SHALL search across meeting titles, transcript text, Live_Notes, and Meeting_Summary content for matches.
3. THE Platform SHALL return search results ranked by relevance, with each result showing the meeting title, date, and a short text excerpt containing the matched term highlighted.
4. THE Platform SHALL return search results within 2 seconds for a query against a history of up to 500 meetings.
5. THE Platform SHALL restrict search results to meetings the requesting user attended; cross-user data SHALL NOT be exposed.

---

### Requirement 15: Late Join Recovery

**User Story:** As a Participant who joins a meeting late, I want a quick AI-generated briefing of what I missed, so that I can contribute to the conversation without asking others to repeat themselves.

#### Acceptance Criteria

1. WHEN a Participant joins a meeting that has been in progress for more than 2 minutes, THE AI_Assistant SHALL automatically generate a Late_Join_Recovery briefing.
2. THE Late_Join_Recovery briefing SHALL include: key decisions made before the Participant joined, a summary of main discussion points, and any Action_Items assigned to the joining Participant specifically.
3. THE AI_Assistant SHALL deliver the Late_Join_Recovery briefing to the Participant within 10 seconds of the Participant joining.
4. THE Late_Join_Recovery briefing SHALL be rendered in the joining Participant's Language_Preference.
5. WHEN a Participant who was present from the start briefly disconnects and reconnects, THE Platform SHALL NOT trigger Late_Join_Recovery if the absence was less than 60 seconds.

---

### Requirement 16: Meeting History and Management

**User Story:** As a user, I want to view and manage my past and upcoming meetings, so that I can stay organised.

#### Acceptance Criteria

1. THE Platform SHALL provide an authenticated meeting history page listing all meetings the user has hosted or attended, sorted by most recent first.
2. EACH meeting entry in the history SHALL display: meeting title (or "Untitled Meeting"), date, duration, Participant count, and links to the Meeting_Summary and transcript.
3. THE Platform SHALL allow the Host to delete a meeting record; WHEN a meeting is deleted, THE Platform SHALL permanently remove the meeting, its transcript, its Meeting_Summary, and all associated Action_Items from storage.
4. WHEN a Host deletes a meeting, THE Platform SHALL revoke access to that meeting's data for all other Participants within 60 seconds.
5. THE Platform SHALL allow the Host to rename a meeting title at any time before or after the meeting ends.

---

### Requirement 17: AI Pipeline — Speech-to-Text Round-Trip Integrity

**User Story:** As the Platform, I want the full speech processing pipeline to faithfully preserve the semantic content of spoken words, so that translations and notes are accurate.

#### Acceptance Criteria

1. THE STT_Engine SHALL produce identical transcripts for acoustically identical Audio_Stream segments when processed multiple times (deterministic output for the same audio input and model weights).
2. FOR ALL valid transcript strings produced by the STT_Engine, encoding that transcript to bytes using UTF-8 and decoding it back SHALL produce the original string (UTF-8 round-trip property).
3. THE Translation_Engine SHALL produce identical output text for identical (source_text, source_language, target_language) inputs when the model weights are unchanged (deterministic translation).
4. FOR ALL translated text strings, THE TTS_Engine SHALL produce audio output; the TTS_Engine SHALL NOT return an empty audio buffer for any non-empty input string in a supported language.
5. THE Translation_Cache serialisation and deserialisation SHALL be lossless: FOR ALL cached entries, deserialising a serialised cache entry SHALL produce an object equal to the original.

---

### Requirement 18: Real-Time Communication Infrastructure

**User Story:** As the Platform, I want reliable real-time signalling and media transport, so that meetings are stable and low-latency.

#### Acceptance Criteria

1. THE Signalling_Server SHALL handle WebRTC offer, answer, and ICE candidate messages over a persistent WebSocket connection authenticated with a valid JWT.
2. WHEN a WebSocket connection is established, THE Signalling_Server SHALL confirm the connection within 1 second by sending a session confirmation message containing the meeting identifier and the Participant's role.
3. WHEN a Participant disconnects unexpectedly (network drop), THE Platform SHALL detect the disconnection within 5 seconds using WebSocket heartbeat and SHALL notify remaining Participants.
4. THE Platform SHALL re-admit a Participant who reconnects within 60 seconds of an unexpected disconnection to the same meeting session without requiring a new join flow.
5. WHILE a meeting is in progress, THE Platform SHALL broadcast Participant state changes (join, leave, mute, language change) to all connected Participants via WebSocket within 500 milliseconds.

---

### Requirement 19: Performance and Scalability

**User Story:** As the Platform, I want to handle concurrent meetings efficiently, so that the user experience remains smooth as adoption grows.

#### Acceptance Criteria

1. THE Platform SHALL process the full speech pipeline (STT + Translation + TTS) end-to-end and deliver synthesised audio to the target Participant within 3 seconds of the source Participant finishing an Utterance under a load of 5 concurrent meetings with 5 Participants each.
2. THE Translation_Cache SHALL reduce repeated translation inference calls; WHEN the same Utterance is spoken again (cache hit), THE Platform SHALL deliver audio within 500 milliseconds.
3. THE Backend API SHALL respond to non-AI REST endpoints (meeting CRUD, user management) within 200 milliseconds at the 95th percentile under a load of 100 concurrent requests.
4. THE Platform SHALL support Docker Compose deployment scaling the backend to at least 2 worker instances behind a load balancer without data inconsistency.
5. THE Platform SHALL log all AI pipeline stage durations (STT, Translation, TTS) with millisecond precision to enable performance monitoring and regression detection.

---

### Requirement 20: Data Privacy and Security

**User Story:** As a Participant, I want my meeting audio, transcripts, and personal data to be handled securely, so that sensitive conversations remain private.

#### Acceptance Criteria

1. THE Platform SHALL transmit all media and signalling data over encrypted channels: WebRTC media via DTLS-SRTP and WebSocket connections over WSS (TLS 1.2 or higher).
2. THE Platform SHALL NOT store raw Audio_Stream recordings; only transcripts, translations, and synthesised audio segments SHALL be persisted.
3. THE Platform SHALL restrict access to meeting transcripts and summaries to authenticated Participants who attended the meeting; requests from non-attendees SHALL receive a 403 Forbidden response.
4. THE Platform SHALL purge Translation_Cache entries from Redis after their 24-hour TTL without requiring manual intervention.
5. WHEN a user deletes their account, THE Platform SHALL delete all personal data including display name, email, meeting history, and associated transcripts within 30 seconds, with the exception of anonymised aggregate statistics.
6. THE Platform SHALL use parameterised queries for all database operations to prevent SQL injection attacks.

