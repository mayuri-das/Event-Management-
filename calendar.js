document.addEventListener("DOMContentLoaded", function () {
  const calendarLink = document.getElementById("calendar-link");
  const calendarDropdown = document.getElementById("calendar-dropdown");
  let calendarInstance = null;

  console.log("Calendar link:", calendarLink);
  console.log("Calendar dropdown:", calendarDropdown);

  function createCalendarEvents() {
    const events = [
      {
        date: "2025-03-10",
        title: "Tech Innovators Summit 2025",
        color: "#28a745",
      },
      {
        date: "2025-04-05",
        title: "Cultural Fest",
        color: "#28a745",
      },
      {
        date: "2024-01-15",
        title: "Hackathon 2024",
        color: "#28a745",
      },
      {
        date: "2024-12-05",
        title: "Sports Meet 2024",
        color: "#28a745",
      },
      {
        date: "2024-10-20",
        title: "Entrepreneurship Workshop",
        color: "#28a745",
      },
    ];

    return events.reduce((acc, event) => {
      acc[event.date] = {
        modifier: "event-day",
        class: "event-day vanilla-calendar-date--event",
        html: `<span class="event-desc">${event.title}</span>`,
      };
      return acc;
    }, {});
  }

  function initializeCalendar() {
    if (calendarInstance) return;

    try {
      calendarInstance = new VanillaCalendar("#calendar", {
        settings: {
          lang: "en",
          selection: {
            day: "single",
          },
          visibility: {
            weekend: true,
          },
        },
        popups: createCalendarEvents(),
        actions: {
          clickDay(event, dates) {
            event.stopPropagation();
            console.log("Selected date:", dates);
          },
        },
      });
      calendarInstance.init();
      console.log("Calendar initialized successfully");
    } catch (error) {
      console.error("Failed to initialize calendar:", error);
    }
  }

  function toggleCalendar(e) {
    e.preventDefault();
    if (!calendarDropdown) {
      console.error("Calendar dropdown not found");
      return;
    }
    console.log("Toggling calendar");
    calendarDropdown.classList.toggle("active");

    if (calendarDropdown.classList.contains("active") && !calendarInstance) {
      initializeCalendar();
    }
  }

  function handleOutsideClick(e) {
    if (!calendarLink || !calendarDropdown) return;

    const isClickInsideCalendar =
      calendarDropdown.contains(e.target) ||
      calendarLink.contains(e.target) ||
      e.target.closest(".vanilla-calendar-header") ||
      e.target.closest(".vanilla-calendar-years") ||
      e.target.closest(".vanilla-calendar-months");

    if (!isClickInsideCalendar) {
      calendarDropdown.classList.remove("active");
    }
  }

  if (calendarLink) {
    calendarLink.addEventListener("click", toggleCalendar);
    console.log("Calendar click event listener attached");
  } else {
    console.error("Calendar link not found in DOM");
  }

  document.addEventListener("click", handleOutsideClick);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && calendarDropdown) {
      calendarDropdown.classList.remove("active");
    }
  });
});