# Requirements Document

## 1. Application Overview

### 1.1 Application Name
PlayThis

### 1.2 Application Description
PlayThis is a web-based Universal URL Analyzer and Video Playback Platform that enables users to paste any URL (direct video files, redirect links, HTML pages, API endpoints, CDN links, streaming URLs) and instantly watch the video in a custom-built player. The platform intelligently analyzes URLs, extracts playable media streams, and provides detailed diagnostics. It supports multiple video formats and streaming protocols, providing a clean, fast, and modern viewing experience across desktop, tablet, and mobile devices.

### 1.3 Core Objective
Allow users to watch videos from any publicly accessible URL without leaving the platform, with automatic URL analysis, stream extraction, seamless playback experience, and playback history management.

---

## 2. Users and Usage Scenarios

### 2.1 Target Users
- Users who want to watch videos from various sources in one unified player
- Users who need to watch videos from direct file URLs, redirect links, HTML pages, or API endpoints
- Users who prefer a clean, ad-free video watching experience with automatic stream detection
- Developers who need detailed URL analysis and extraction diagnostics

### 2.2 Core Usage Scenarios
- Paste any URL (video file, webpage, API, redirect link) and start watching immediately
- Automatically extract playable video streams from HTML pages or API responses
- Resume watching previously played videos from last position
- Share video links with others through PlayThis platform
- Watch videos with custom subtitles
- Debug URL processing and stream extraction with detailed diagnostics

---

## 3. Page Structure and Functionality

### 3.1 Page Structure

```
PlayThis Application
├── Homepage (/)
│   ├── Top Navigation
│   ├── Hero Section
│   ├── Example URLs Section
│   └── Recent Videos Section
├── Player Page (/watch)
│   ├── Video Player
│   ├── URL Inspector Panel
│   ├── Video Information Panel
│   ├── Subtitle Controls
│   └── Developer Debug Mode Panel
├── History Page (/history)
│   └── Recently Played Videos List
├── Settings Page (/settings)
│   └── User Preferences
└── Backend (Supabase Edge Functions)
    ├── Smart URL Processing Engine
    └── Playback Proxy (route: proxy)
```

### 3.2 Homepage (/)

#### 3.2.1 Top Navigation
- Display PlayThis logo
- Navigation links: Home, History, Settings
- Navigate to corresponding pages when clicked

#### 3.2.2 Hero Section
- Display large PlayThis logo
- Display tagline: \"Paste Any URL and Watch Instantly - Works with Video Files, Webpages, APIs, and More\"
- Provide large URL input field with placeholder text: \"Paste any URL here (video file, webpage, API, redirect link)...\"
- Provide Analyze & Play button to submit URL and start analysis
- Provide Clear button to clear input field
- Support Enter key to submit URL and start analysis
- Support drag and drop URL into input field

#### 3.2.3 Example URLs Section
- Display example video URLs for user reference (direct MP4, HLS stream, HTML page with embedded video, API endpoint)
- Allow users to click example URLs to auto-fill input field

#### 3.2.4 Recent Videos Section
- Display recently played videos from local history
- Show video thumbnail, title, and last watched date
- Allow users to click to resume playback

### 3.3 Player Page (/watch)

#### 3.3.1 URL Parameter
- Accept video URL as query parameter: /watch?url=VIDEO_URL
- Send URL to backend Smart URL Processing Engine for analysis
- Load and play video from processed URL

#### 3.3.2 Smart URL Processing Flow
- User submits URL
- Frontend sends URL to Supabase Edge Function for analysis
- Backend detects URL type and processes accordingly
- Backend returns final playable URL or error message
- Frontend loads video in custom player or displays error

#### 3.3.3 Custom Video Player
- Display video content in custom player interface
- Provide Play/Pause button
- Provide timeline seek bar for video navigation
- Provide volume control slider
- Provide mute/unmute button
- Provide playback speed selector (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- Provide fullscreen mode toggle
- Provide Picture-in-Picture mode toggle
- Display buffering indicator during video loading
- Display playback status indicator
- Auto-hide controls after 3 seconds of inactivity
- Show controls on mouse movement or touch

#### 3.3.4 Keyboard Shortcuts
- Space: Play/Pause
- Left Arrow: Rewind 10 seconds
- Right Arrow: Forward 10 seconds
- Up Arrow: Increase volume
- Down Arrow: Decrease volume
- M: Mute/Unmute
- F: Toggle fullscreen

#### 3.3.5 Mobile Gestures
- Double tap left side: Rewind 10 seconds
- Double tap right side: Forward 10 seconds
- Swipe up/down on left side: Volume control
- Swipe up/down on right side: Brightness control
- Optimize layout for landscape orientation

#### 3.3.6 URL Inspector Panel
- Display Original URL
- Display Final URL (after redirects and processing)
- Display Content Type
- Display HTTP Status Code
- Display Redirect Count
- Display Detected Type (Direct Video File, HLS Stream, DASH Stream, Redirect Link, Download Link, CDN Link, HTML Page, API Endpoint, Embed Page, Unknown Source)
- Display Video Found status (Yes/No)
- Allow users to toggle panel visibility

#### 3.3.7 Video Information Panel
- Display file name extracted from URL
- Display full video URL
- Display video format
- Display video resolution (if available)
- Display video duration
- Display file size (if available)

#### 3.3.8 Subtitle Controls
- Provide option to upload SRT subtitle file
- Provide option to upload VTT subtitle file
- Provide option to input subtitle URL
- Provide enable/disable subtitle toggle
- Provide subtitle styling options (font size, color, background)

#### 3.3.9 Share Feature
- Provide \"Copy Share Link\" button
- Generate shareable PlayThis URL with encoded video URL
- Copy generated URL to clipboard when button clicked

#### 3.3.10 Resume Playback
- When user opens previously watched video, display prompt: \"Continue from [TIMESTAMP]?\"
- Provide \"Resume\" button to continue from last position
- Provide \"Start Over\" button to play from beginning

#### 3.3.11 Developer Debug Mode Panel
- Provide toggle to enable/disable debug mode
- Display Request Headers
- Display Response Headers
- Display Content-Type
- Display Redirect Chain (all intermediate URLs)
- Display Extracted URLs (all video URLs found during analysis)
- Display Stream Detection Results (detection log and extraction steps)
- Allow users to copy debug information to clipboard

#### 3.3.12 Smart Fallback Display
- When no playable video stream is detected, display message: \"No playable video stream detected.\"
- Display Response Content Type
- Display Response Preview (first 500 characters of response body)
- Display Extraction Log (steps taken during URL analysis)
- Provide \"Try Again\" button to retry analysis

### 3.4 History Page (/history)

#### 3.4.1 Recently Played Videos List
- Display list of recently played videos
- Show video thumbnail, title, URL, watch date, and playback progress
- Allow users to click video to resume playback
- Allow users to delete individual history entries

### 3.5 Settings Page (/settings)

#### 3.5.1 User Preferences
- Provide option to clear all history
- Provide option to enable/disable auto-resume playback
- Provide option to set default playback speed
- Provide option to set default volume level
- Provide option to enable/disable Developer Debug Mode by default

### 3.6 Backend: Smart URL Processing Engine (Supabase Edge Function)

#### 3.6.1 URL Analysis Endpoint
- Accept URL as input parameter
- Detect URL type based on file extension, content type, and response analysis
- Return processed result including final URL, detected type, and metadata

#### 3.6.2 URL Type Detection
- Detect Direct Video File (MP4, WEBM, MOV, OGG)
- Detect HLS Stream (.m3u8)
- Detect DASH Stream (.mpd)
- Detect Redirect Link
- Detect Download Link
- Detect CDN Link
- Detect HTML Page
- Detect API Endpoint
- Detect Embed Page
- Detect Unknown Source

#### 3.6.3 Redirect Resolution
- Follow all HTTP redirects (301, 302, 307, 308)
- Track redirect chain and count
- Resolve final destination URL
- Return final URL and redirect count

#### 3.6.4 HTML Page Analysis
- Download HTML page source
- Search for video URLs: mp4, webm, m3u8
- Search for video tags and source tags
- Search for JSON video metadata in script tags
- Search for OpenGraph video tags (og:video)
- Search for embedded players (iframe src)
- Extract first playable stream found
- Return extracted URL or null if none found

#### 3.6.5 API Response Analysis
- Parse JSON response body
- Search for video URL fields: video_url, stream_url, playback_url, file_url, media_url, sources
- Extract first valid media URL found
- Return extracted URL or null if none found

#### 3.6.6 Stream Extraction Engine
- Extract MP4 links from HTML pages
- Extract HLS playlists (.m3u8)
- Extract embedded video sources
- Parse JSON media responses
- Follow redirects automatically
- Return extraction log with all steps taken

### 3.7 Backend: Playback Proxy (Supabase Edge Function route: proxy)

#### 3.7.1 CORS Bypass
- Accept video URL as parameter
- Fetch video content from original source
- Return video content with appropriate CORS headers
- Allow cross-origin requests from PlayThis frontend

#### 3.7.2 Range Request Support
- Forward HTTP Range headers from client to origin server
- Support partial content requests (HTTP 206)
- Enable video seeking and buffering

#### 3.7.3 Chunk Streaming
- Stream video content in chunks
- Support progressive loading
- Optimize bandwidth usage

#### 3.7.4 Seeking and Buffering
- Support fast seeking within video timeline
- Implement smart buffering strategy
- Handle range requests for efficient playback

---

## 4. Business Rules and Logic

### 4.1 Supported Video Sources
The application attempts playback for the following formats and protocols:
- MP4 files
- WEBM files
- MOV files
- OGG files
- M3U8 streams (HLS)
- MPD streams (DASH)
- Direct media file URLs
- Redirect links
- Download links
- CDN links
- HTML pages with embedded videos
- API endpoints returning video URLs
- Publicly accessible video streams

### 4.2 URL Processing Workflow
1. User submits URL
2. Frontend sends URL to Smart URL Processing Engine
3. Backend detects URL type
4. For Direct Video Files: Return URL immediately
5. For Redirect Links: Follow all redirects and return final URL
6. For HTML Pages: Download page source, search for video URLs in video tags, source tags, JSON metadata, OpenGraph tags, embedded players. Return first playable stream found.
7. For API Endpoints: Parse JSON response, search for video URL fields (video_url, stream_url, playback_url, file_url, media_url, sources). Return first valid media URL found.
8. For Unknown Sources: Attempt generic extraction and return result or error
9. Frontend receives processed URL and loads in player
10. If no video found, display Smart Fallback with diagnostics

### 4.3 Video Streaming
- Implement chunk-based streaming for supported formats
- Support HTTP range requests for progressive loading
- Implement smart buffering to optimize playback
- Support fast seeking within video timeline
- Use Playback Proxy for CORS-restricted sources

### 4.4 History Storage
Store the following information locally for each played video:
- Original URL (user-submitted URL)
- Final URL (processed URL)
- Video title (extracted from URL or file name)
- Last watched position (timestamp)
- Total duration
- Watch date and time
- Playback progress percentage
- Detected URL type

### 4.5 Share Link Generation
- Encode original video URL to create shareable PlayThis link
- Format: playthis.vercel.app/watch?url=ENCODED_URL
- Opening shared link triggers URL analysis and playback

### 4.6 Auto-Resume Logic
- When user opens a video that exists in history with playback progress > 5%
- Display resume prompt with last watched timestamp
- If user selects \"Resume\", start playback from saved position
- If user selects \"Start Over\", start playback from beginning and reset saved position

### 4.7 Debug Mode Logic
- When Developer Debug Mode is enabled, display detailed diagnostics
- Log all URL processing steps
- Display request/response headers
- Show redirect chain
- Show extracted URLs
- Show stream detection results

---

## 5. Exceptions and Edge Cases

| Scenario | Handling |
|----------|----------|
| Invalid URL format | Display error message: \"Invalid URL format. Please enter a valid URL.\" |
| Unsupported video format | Display error message: \"Unsupported video format. Please try a different URL.\" |
| Video URL not accessible | Display error message: \"Unable to load video. Please check the URL and try again.\" |
| Network connection lost during playback | Display error message: \"Connection lost. Attempting to reconnect...\" and retry loading |
| Video fails to load | Display error message with retry option |
| Empty URL submission | Display error message: \"Please enter a URL.\" |
| Subtitle file upload fails | Display error message: \"Failed to load subtitle file. Please try again.\" |
| Local storage full | Display warning message and prompt user to clear history |
| Video format not supported by browser | Display error message: \"Your browser does not support this video format.\" |
| No video stream detected in HTML page | Display Smart Fallback with response content type, response preview, and extraction log |
| API response does not contain video URL | Display Smart Fallback with JSON response preview and extraction log |
| Redirect loop detected | Display error message: \"Redirect loop detected. Unable to resolve final URL.\" |
| CORS error during direct playback | Automatically retry using Playback Proxy |
| Backend Edge Function timeout | Display error message: \"URL analysis timed out. Please try again.\" |
| Backend Edge Function error | Display error message: \"URL processing failed. Please try again later.\" |

---

## 6. Acceptance Criteria

1. User opens PlayThis homepage and sees URL input field with Analyze & Play button
2. User pastes any URL (e.g., HTML page with embedded video, API endpoint, or direct MP4 URL) into input field
3. User clicks Analyze & Play button or presses Enter key
4. Application sends URL to backend Smart URL Processing Engine for analysis
5. Backend detects URL type, extracts playable video stream, and returns final URL
6. Application redirects to player page (/watch?url=...) and displays URL Inspector Panel with Original URL, Final URL, Detected Type, and Video Found status
7. Video plays in custom player with visible controls (play/pause, timeline, volume)
8. User can seek through video using timeline seek bar
9. Video playback position is saved to local history with original URL and final URL
10. User navigates to History page and sees the recently played video

---

## 7. Out of Scope for Current Release

- User account system and cloud-based history sync
- Video download functionality
- Playlist creation and management
- Video editing or trimming features
- Social features (comments, likes, sharing to social media)
- Video upload to PlayThis servers
- Video transcoding or format conversion
- Advanced analytics or viewing statistics
- Multi-language interface localization
- Chromecast or AirPlay support
- Video quality selection for adaptive streaming
- Automatic subtitle generation or translation
- Video bookmarking or favorites system
- Parental controls or content filtering
- Authentication or authorization for private video sources
- Paid video source support (subscription services, DRM-protected content)
- Batch URL processing or bulk analysis
- Video thumbnail generation or preview
- Advanced HTML parsing (JavaScript-rendered content, dynamic video loading)
- Support for password-protected or login-required video sources