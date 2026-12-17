# Entity-Relationship Diagram — Night Owl Event Discovery

Because Night Owl runs strictly on static local JSON (`public/data/events.json`) and browser `localStorage` (`night-owl-saved-events`), this ER diagram models the logical entities, relationships, and client-side persistence keys.

```mermaid
erDiagram
    CATEGORY ||--o{ EVENT : "classifies"
    EVENT ||--o{ EVENT_TAG : "labeled_with"
    TAG ||--o{ EVENT_TAG : "referenced_by"
    EVENT ||--o| SAVED_BOOKMARK : "bookmarked_in_localStorage"

    CATEGORY {
        string key PK "music | comedy | food | film | art"
        string label "Display label from CATEGORY_LABELS"
    }

    EVENT {
        string id PK "Unique identifier (e.g. evt-01)"
        string title "Event title (supports long titles)"
        string category FK "EventCategory union"
        int daysFromToday "Relative offset from local calendar day"
        string startTime "24-hour HH:mm format"
        string venue "Mumbai venue / neighborhood"
        string city "Mumbai"
        number price "INR amount (0 = Free)"
        string image "Local 16:10 artwork path"
        string imageAlt "Descriptive alt text"
        string description "Short event summary"
    }

    TAG {
        string name PK "Normalized lowercase tag slug"
    }

    EVENT_TAG {
        string eventId FK
        string tagName FK
    }

    SAVED_BOOKMARK {
        string storageKey PK "night-owl-saved-events"
        string eventId FK "Stored as deduplicated JSON string[]"
    }
```
