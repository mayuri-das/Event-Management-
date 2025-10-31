document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM fully loaded and parsed");

  // Function to show a temporary success message
  const showSuccessMessage = (message, callback) => {
    const messageElement = document.createElement("div");
    messageElement.classList.add("success-message");
    messageElement.textContent = message;
    document.body.appendChild(messageElement);

    // Fade in
    setTimeout(() => {
      messageElement.classList.add("visible");
    }, 10);

    // Fade out and remove after 3 seconds
    setTimeout(() => {
      messageElement.classList.remove("visible");
      setTimeout(() => {
        messageElement.remove();
        if (callback) callback(); // Execute callback (e.g., redirect) after fade-out
      }, 500); // Match the transition duration
    }, 3000);
  };

  // Function to show a temporary error message
  const showErrorMessage = (message, callback) => {
    const messageElement = document.createElement("div");
    messageElement.classList.add("error-message");
    messageElement.textContent = message;
    document.body.appendChild(messageElement);

    // Fade in
    setTimeout(() => {
      messageElement.classList.add("visible");
    }, 10);

    // Fade out and remove after 3 seconds
    setTimeout(() => {
      messageElement.classList.remove("visible");
      setTimeout(() => {
        messageElement.remove();
        if (callback) callback(); // Execute callback (e.g., redirect) after fade-out
      }, 500); // Match the transition duration
    }, 3000);
  };

  // Function to update all buttons for a specific event
  const updateAllButtonsForEvent = (eventName) => {
    const registerButtons = document.querySelectorAll(".btn");
    registerButtons.forEach((button) => {
      const buttonEventName =
        button.parentElement.querySelector("h3").textContent;
      if (
        buttonEventName === eventName &&
        !button.classList.contains("registered")
      ) {
        button.textContent = "Registered";
        button.classList.add("registered");
        button.disabled = true;
      }
    });
  };

  // Validate user session
  const validateSession = async () => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (userId && token) {
      try {
        const response = await fetch(
          `http://localhost:8888/api/events/my-events/${userId}`,
          {
            cache: "no-store",
          }
        );
        if (response.status === 500) {
          console.log("User ID not found in database, logging out");
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          showErrorMessage("Session invalid. Please log in again.", () => {
            window.location.href = "auth.html";
          });
        }
      } catch (error) {
        console.error("Session validation error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        showErrorMessage("Session invalid. Please log in again.", () => {
          window.location.href = "auth.html";
        });
      }
    }
  };

  // Run session validation on page load
  validateSession();

  // Menu Toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
      menuToggle.textContent = navLinks.classList.contains("active")
        ? "✕"
        : "☰";
    });
  }

  // Tab Switching for Auth
  const tabs = document.querySelectorAll(".tab");
  const forms = document.querySelectorAll(".auth-form");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      console.log("Tab clicked:", tab.dataset.tab);
      tabs.forEach((t) => t.classList.remove("active"));
      forms.forEach((f) => f.classList.remove("active"));
      tab.classList.add("active");
      document
        .getElementById(tab.dataset.tab + "-form")
        .classList.add("active");
    });
  });

  // Login Form
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    console.log("Login form listener attached");
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const enrollmentId = document.getElementById("login-enrollmentId").value;
      const password = document.getElementById("login-password").value;

      if (!enrollmentId || !password) {
        showErrorMessage("Please fill all required fields.");
        return;
      }

      try {
        console.log("Submitting login:", {
          enrollmentId,
          password,
        });
        const response = await fetch("http://localhost:8888/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            enrollmentId,
            password,
          }),
        });
        console.log("Response status:", response.status);
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `HTTP error! Status: ${response.status}, Body: ${errorText}`
          );
        }
        const result = await response.json();
        console.log("Login response:", result);
        if (result.msg === "Login successful") {
          localStorage.setItem("token", result.token);
          localStorage.setItem("userId", result.userId);
          showSuccessMessage("Logged in successfully!", () => {
            window.location.href = "index.html"; // Redirect to homepage after login
          });
        } else {
          showErrorMessage(result.msg || "Login failed");
        }
      } catch (error) {
        console.error("Login error:", error.message);
        showErrorMessage(`Login failed: ${error.message}`);
      }
    });
  } else {
    console.error("Login form not found in DOM");
  }

  // Register Form
  const registerForm = document.getElementById("register-form");
  const registerButton = document.querySelector("#register-form button");
  if (registerForm && registerButton) {
    console.log("Register form listener attached");
    registerButton.disabled = false;
    console.log("Register button disabled state:", registerButton.disabled);

    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      console.log("Register form submit event triggered");
      const name = document.getElementById("register-name").value;
      const email = document.getElementById("register-email").value;
      const enrollmentId = document.getElementById(
        "register-enrollmentId"
      ).value;
      const password = document.getElementById("register-password").value;
      const selectedEvent = document.getElementById("event").value;

      if (!name || !email || !enrollmentId || !password) {
        showErrorMessage("Please fill all required fields.");
        return;
      }

      try {
        console.log("Submitting registration:", {
          name,
          email,
          enrollmentId,
          password,
        });
        const response = await fetch(
          "http://localhost:8888/api/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name,
              email,
              enrollmentId,
              password,
            }),
          }
        );
        console.log("Response status:", response.status);
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `HTTP error! Status: ${response.status}, Body: ${errorText}`
          );
        }
        const result = await response.json();
        console.log("Register response:", result);
        if (result.msg === "Registration successful") {
          localStorage.setItem("token", result.token);
          localStorage.setItem("userId", result.userId);
          const eventResponse = await fetch(
            "http://localhost:8888/api/events/register",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                userId: result.userId,
                event: selectedEvent,
              }),
            }
          );
          const eventResult = await eventResponse.json();
          console.log("Event registration response:", eventResult);
          showSuccessMessage(
            `Registered successfully! ${eventResult.msg}`,
            () => {
              window.location.href = "my-events.html"; // Redirect to events page after register
            }
          );
        } else {
          showErrorMessage(result.msg || "Registration failed");
        }
      } catch (error) {
        console.error("Registration error:", error.message);
        showErrorMessage(`Registration failed: ${error.message}`);
      }
    });
  } else {
    console.error("Register form or button not found in DOM");
  }

  // Contact Form Submission
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    console.log("Contact form listener attached");
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const message = document.getElementById("message").value;

      if (!name || !email || !message) {
        showErrorMessage("Please fill all required fields.");
        return;
      }

      // Simulate sending the message (no actual backend)
      console.log("Contact form submitted:", {
        name,
        email,
        message,
      });
      showSuccessMessage("Message sent successfully!", () => {
        contactForm.reset(); // Reset the form after submission
      });
    });
  }

  // Preselect event based on URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const eventName = urlParams.get("event");
  if (eventName) {
    const eventSelect = document.getElementById("event");
    if (eventSelect) {
      Array.from(eventSelect.options).forEach((option) => {
        if (option.text === eventName) {
          option.selected = true;
        }
      });
    }
  }

  // Event Registration (on index.html) and Update Button State
  const registerButtons = document.querySelectorAll(".btn");
  const userId = localStorage.getItem("userId");
  if (userId) {
    fetch(`http://localhost:8888/api/events/my-events/${userId}`, {
      cache: "no-store",
    })
      .then((response) => response.json())
      .then((data) => {
        const registeredEvents = data.events;
        registerButtons.forEach((button) => {
          const buttonEventName =
            button.parentElement.querySelector("h3").textContent;
          if (registeredEvents.includes(buttonEventName)) {
            button.textContent = "Registered";
            button.classList.add("registered");
            button.disabled = true;
          }
        });
      })
      .catch((error) => {
        console.error("Error fetching registered events:", error);
      });
  }

  registerButtons.forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      const eventName = button.parentElement.querySelector("h3").textContent;
      if (!token || !userId) {
        const href = button.getAttribute("href");
        window.location.href = href;
      } else {
        try {
          const response = await fetch(
            "http://localhost:8888/api/events/register",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                userId,
                event: eventName,
              }),
            }
          );
          const result = await response.json();
          console.log("Event registration result:", result);
          if (result.msg.includes("successfully")) {
            button.textContent = "Registered";
            button.classList.add("registered");
            button.disabled = true;
            updateAllButtonsForEvent(eventName);
            showSuccessMessage(
              `User has registered to ${eventName} successfully!`
            );
          } else {
            showErrorMessage(result.msg);
          }
        } catch (error) {
          console.error("Event registration error:", error.message);
          showErrorMessage(`Event registration failed: ${error.message}`);
        }
      }
    });
  });

  // Fetch and Display My Events with Unregister Button
  const eventsList = document.getElementById("events-list");
  if (eventsList) {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      showErrorMessage("Please log in to view your events.", () => {
        window.location.href = "auth.html";
      });
      return;
    }

    const attachUnregisterListeners = () => {
      const unregisterButtons = document.querySelectorAll(".unregister-btn");
      unregisterButtons.forEach((button) => {
        button.removeEventListener("click", handleUnregister); // Prevent duplicate listeners
        button.addEventListener("click", handleUnregister);
      });
    };

    const handleUnregister = async (event) => {
      const button = event.currentTarget;
      const eventName = button.parentElement.querySelector("h3").textContent;
      try {
        // Immediately remove the card from the UI for instant feedback
        button.closest(".event-card").remove();
        const response = await fetch(
          "http://localhost:8888/api/events/unregister",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId,
              event: eventName,
            }),
          }
        );
        const result = await response.json();
        console.log("Unregister result:", result);
        if (result.msg.includes("unregistered")) {
          showSuccessMessage(
            `Successfully unregistered from ${eventName}`,
            () => {
              loadEvents(); // Reload events to ensure consistency
            }
          );
          // Update register buttons on index.html if navigated back
          updateAllButtonsForEvent(eventName);
        } else {
          showErrorMessage(result.msg);
          loadEvents(); // Reload to restore the card if unregister failed
        }
      } catch (error) {
        console.error("Unregister error:", error.message);
        showErrorMessage(`Failed to unregister: ${error.message}`);
        loadEvents(); // Reload to restore the card if an error occurred
      }
    };

    const loadEvents = async () => {
      console.log("Loading events for userId:", userId);
      try {
        const response = await fetch(
          `http://localhost:8888/api/events/my-events/${userId}`,
          {
            cache: "no-store",
          }
        );
        console.log("My Events response status:", response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        console.log("My Events data:", data);

        // Clear existing content
        eventsList.innerHTML = "";
        if (data.events.length === 0) {
          eventsList.innerHTML =
            "<p>You have not registered for any events.</p>";
          return;
        }

        const eventDetails = {
          "Tech Innovators Summit 2025": {
            date: "10-03-2025",
            description:
              "Join industry leaders for a day of tech discussions, AI advancements, and future trends.",
            image: "images/tech.jpeg",
          },
          "Cultural Fest": {
            date: "05-04-2025",
            description:
              "A celebration of music, dance, and art! Participate in competitions and live performances.",
            image: "images/culture.jpg",
          },
        };

        // Use Set to remove duplicates in case they still exist
        const uniqueEvents = [...new Set(data.events)];
        uniqueEvents.forEach((event) => {
          const details = eventDetails[event] || {
            date: "N/A",
            description: "No description available.",
            image: "images/event-placeholder.jpg",
          };
          const eventCard = document.createElement("article");
          eventCard.classList.add("event-card");
          eventCard.innerHTML = `
            <div class="event-image">
              <img src="${details.image}" alt="${event}" />
            </div>
            <h3>${event}</h3>
            <p class="date">Date: ${details.date}</p>
            <p>${details.description}</p>
            <button class="btn unregister-btn">Unregister</button>
          `;
          eventsList.appendChild(eventCard);
        });

        // Attach unregister listeners after DOM update
        attachUnregisterListeners();
      } catch (error) {
        console.error("Error fetching events:", error);
        eventsList.innerHTML = "<p>Error loading events.</p>";
      }
    };

    // Load events once on page load
    loadEvents();
  }

  // Logout Functionality
  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      showSuccessMessage("Logged out successfully!", () => {
        window.location.href = "index.html";
      });
    });
  }

  // Dynamic Navbar Link
  const updateNavbar = () => {
    const authLink = document.getElementById("auth-link");
    if (authLink) {
      const token = localStorage.getItem("token");
      if (token) {
        authLink.innerHTML = '<a href="my-events.html">My Events</a>';
      } else {
        authLink.innerHTML = '<a href="auth.html">Login/Register</a>';
      }
    }
  };

  // Update navbar on page load and when localStorage changes
  updateNavbar();
  window.addEventListener("storage", updateNavbar);

  // Adjust event container alignment based on the number of cards
  const eventContainers = document.querySelectorAll(".event-container");

  eventContainers.forEach((container) => {
    const eventCards = container.querySelectorAll(".event-card");
    if (eventCards.length > 3) {
      container.classList.add("many-events");
    }
  });
});
