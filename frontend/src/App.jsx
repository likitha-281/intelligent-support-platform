import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8002";

function App() {
  const [tickets, setTickets] = useState([]);
  const [allTickets, setAllTickets] = useState([]);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [search, setSearch] = useState("");

  const [selectedTicket, setSelectedTicket] = useState(null);

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    subject: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");


  // ============================================================
  // FETCH FILTERED TICKETS
  // ============================================================

  const fetchTickets = async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (statusFilter) {
        params.append("status", statusFilter);
      }

      if (priorityFilter) {
        params.append("priority", priorityFilter);
      }

      if (categoryFilter) {
        params.append("category", categoryFilter);
      }

      if (teamFilter) {
        params.append("assigned_team", teamFilter);
      }

      if (search) {
        params.append("search", search);
      }

      const query = params.toString();

      const response = await fetch(
        `${API_URL}/tickets/${query ? `?${query}` : ""}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch tickets");
      }

      const data = await response.json();

      setTickets(data);

      // Keep selected ticket updated
      if (selectedTicket) {
        const updatedSelected = data.find(
          (ticket) => ticket.id === selectedTicket.id
        );

        if (updatedSelected) {
          setSelectedTicket(updatedSelected);
        }
      }

    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };


  // ============================================================
  // FETCH ALL TICKETS FOR DASHBOARD
  // ============================================================

  const fetchAllTickets = async () => {
    try {
      const response = await fetch(
        `${API_URL}/tickets/`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to fetch dashboard data"
        );
      }

      const data = await response.json();

      setAllTickets(data);

    } catch (error) {
      console.error(
        "Error fetching dashboard data:",
        error
      );
    }
  };


  // ============================================================
  // LOAD DATA WHEN FILTERS / SEARCH CHANGE
  // ============================================================

  useEffect(() => {
    fetchTickets();
    fetchAllTickets();
  }, [
    statusFilter,
    priorityFilter,
    categoryFilter,
    teamFilter,
    search,
  ]);


  // ============================================================
  // OVERALL DASHBOARD COUNTS
  // ============================================================

  const totalTickets = allTickets.length;

  const openTickets = allTickets.filter(
    (ticket) =>
      ticket.status === "OPEN"
  ).length;

  const highPriorityTickets = allTickets.filter(
    (ticket) =>
      ticket.priority === "HIGH"
  ).length;

  const resolvedTickets = allTickets.filter(
    (ticket) =>
      ticket.status === "RESOLVED"
  ).length;


  // ============================================================
  // FORM INPUT
  // ============================================================

  const handleInputChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // ============================================================
  // CREATE TICKET
  // ============================================================

  const createTicket = async (event) => {
    event.preventDefault();

    setCreating(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tickets/`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "Failed to create ticket"
        );
      }

      setForm({
        customer_name: "",
        customer_email: "",
        subject: "",
        description: "",
      });

      setShowCreateForm(false);

      setMessage(
        `Ticket #${data.id} created successfully`
      );

      setSelectedTicket(data);

      await fetchTickets();
      await fetchAllTickets();

    } catch (error) {
      console.error(
        "Error creating ticket:",
        error
      );

      setMessage(
        error.message ||
        "Unable to create ticket"
      );

    } finally {
      setCreating(false);
    }
  };


  // ============================================================
  // UPDATE TICKET STATUS
  // ============================================================

  const updateStatus = async (
    ticketId,
    newStatus
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticketId}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update ticket"
        );
      }

      const updatedTicket =
        await response.json();

      setSelectedTicket(updatedTicket);

      await fetchTickets();
      await fetchAllTickets();

    } catch (error) {
      console.error(
        "Error updating ticket:",
        error
      );
    }
  };


  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setTeamFilter("");
  };


  return (
    <div className="app">


      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="header">

        <div>

          <h1>
            Intelligent Support Center
          </h1>

          <p>
            AI-powered ticket classification
            and routing
          </p>

        </div>


        <div className="header-actions">

          <button
            className="create-button"
            onClick={() => {
              setShowCreateForm(true);
              setMessage("");
            }}
          >
            + New Ticket
          </button>


          <div className="live-status">

            <span className="live-dot"></span>

            LIVE

          </div>

        </div>

      </header>


      {/* ======================================================
          MESSAGE
      ====================================================== */}

      {message && (
        <div className="message">
          {message}
        </div>
      )}


      {/* ======================================================
          SUMMARY CARDS
      ====================================================== */}

      <section className="summary-grid">

        <div className="summary-card">

          <span>
            Total Tickets
          </span>

          <strong>
            {totalTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            Open Tickets
          </span>

          <strong>
            {openTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            High Priority
          </span>

          <strong>
            {highPriorityTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            Resolved
          </span>

          <strong>
            {resolvedTickets}
          </strong>

        </div>

      </section>


      {/* ======================================================
          FILTERS
      ====================================================== */}

      <section className="filters">

        <h2>
          Ticket Queue
        </h2>


        <div className="filter-row">

          {/* SEARCH */}

          <input
            className="search-input"
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search tickets..."
          />


          {/* STATUS */}

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Statuses
            </option>

            <option value="OPEN">
              Open
            </option>

            <option value="IN_PROGRESS">
              In Progress
            </option>

            <option value="RESOLVED">
              Resolved
            </option>

          </select>


          {/* PRIORITY */}

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Priorities
            </option>

            <option value="HIGH">
              High
            </option>

            <option value="NORMAL">
              Normal
            </option>

          </select>


          {/* CATEGORY */}

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Categories
            </option>

            <option value="PAYMENT">
              Payment
            </option>

            <option value="ACCOUNT">
              Account
            </option>

            <option value="TECHNICAL">
              Technical
            </option>

            <option value="DELIVERY">
              Delivery
            </option>

            <option value="GENERAL">
              General
            </option>

          </select>


          {/* TEAM */}

          <select
            value={teamFilter}
            onChange={(event) =>
              setTeamFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Teams
            </option>

            <option value="Billing Team">
              Billing Team
            </option>

            <option value="Account Support">
              Account Support
            </option>

            <option value="Technical Support">
              Technical Support
            </option>

            <option value="Logistics Team">
              Logistics Team
            </option>

            <option value="General Support">
              General Support
            </option>

          </select>


          {/* CLEAR */}

          <button
            className="clear-button"
            onClick={clearFilters}
          >
            Clear
          </button>

        </div>

      </section>


      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="content">


        {/* ====================================================
            TICKET LIST
        ==================================================== */}

        <section className="ticket-list">

          <div className="section-header">

            <h2>
              Tickets
            </h2>


            <button
              className="refresh-button"
              onClick={() => {
                fetchTickets();
                fetchAllTickets();
              }}
            >
              Refresh
            </button>

          </div>


          {loading ? (

            <div className="empty-state">
              Loading tickets...
            </div>

          ) : tickets.length === 0 ? (

            <div className="empty-state">
              No tickets found.
            </div>

          ) : (

            <div className="tickets">

              {tickets.map(
                (ticket) => (

                  <button
                    className={`ticket-row ${
                      selectedTicket?.id ===
                      ticket.id
                        ? "selected"
                        : ""
                    }`}
                    key={ticket.id}
                    onClick={() =>
                      setSelectedTicket(
                        ticket
                      )
                    }
                  >

                    <div className="ticket-id">
                      #{ticket.id}
                    </div>


                    <div className="ticket-main">

                      <strong>
                        {ticket.subject}
                      </strong>

                      <span>
                        {ticket.customer_name}
                      </span>

                    </div>


                    <div>

                      <span
                        className={`badge category-${ticket.category}`}
                      >
                        {ticket.category}
                      </span>

                    </div>


                    <div>

                      <span
                        className={`badge priority-${ticket.priority}`}
                      >
                        {ticket.priority}
                      </span>

                    </div>


                    <div className="team">

                      {ticket.assigned_team}

                    </div>


                    <div>

                      <span
                        className={`status status-${ticket.status}`}
                      >
                        {ticket.status.replace(
                          "_",
                          " "
                        )}
                      </span>

                    </div>

                  </button>

                )
              )}

            </div>

          )}

        </section>


        {/* ====================================================
            TICKET DETAILS
        ==================================================== */}

        <aside className="details">

          {!selectedTicket ? (

            <div className="details-empty">

              <h2>
                Ticket Details
              </h2>

              <p>
                Select a ticket to view
                its details.
              </p>

            </div>

          ) : (

            <div>


              {/* ----------------------------------------------
                  HEADER
              ---------------------------------------------- */}

              <div className="details-header">

                <div>

                  <span className="ticket-number">
                    Ticket #
                    {selectedTicket.id}
                  </span>

                  <h2>
                    {selectedTicket.subject}
                  </h2>

                </div>


                <span
                  className={`status status-${selectedTicket.status}`}
                >
                  {selectedTicket.status.replace(
                    "_",
                    " "
                  )}
                </span>

              </div>


              {/* ----------------------------------------------
                  CUSTOMER
              ---------------------------------------------- */}

              <div className="detail-block">

                <label>
                  Customer
                </label>

                <p>
                  {selectedTicket.customer_name}
                </p>

                <small>
                  {selectedTicket.customer_email}
                </small>

              </div>


              {/* ----------------------------------------------
                  DESCRIPTION
              ---------------------------------------------- */}

              <div className="detail-block">

                <label>
                  Description
                </label>

                <p>
                  {selectedTicket.description}
                </p>

              </div>


              {/* ----------------------------------------------
                  TICKET INFORMATION
              ---------------------------------------------- */}

              <div className="detail-grid">

                <div>

                  <label>
                    Category
                  </label>

                  <strong>
                    {selectedTicket.category}
                  </strong>

                </div>


                <div>

                  <label>
                    Priority
                  </label>

                  <strong>
                    {selectedTicket.priority}
                  </strong>

                </div>


                <div>

                  <label>
                    Assigned Team
                  </label>

                  <strong>
                    {selectedTicket.assigned_team}
                  </strong>

                </div>


                <div>

                  <label>
                    Created
                  </label>

                  <strong>
                    {new Date(
                      selectedTicket.created_at
                    ).toLocaleString()}
                  </strong>

                </div>

              </div>


              {/* ==================================================
                  AI ANALYSIS
              ================================================== */}

              <div className="ai-analysis">

                <div className="ai-analysis-header">

                  <div>

                    <span className="ai-label">
                      INTELLIGENCE
                    </span>

                    <h3>
                      AI Analysis
                    </h3>

                  </div>


                  <span className="ai-badge">
                    AUTO
                  </span>

                </div>


                <div className="ai-reason">

                  <label>
                    Why this category?
                  </label>

                  <p>
                    {selectedTicket.category_reason ||
                      "Classification explanation is not available for this ticket."}
                  </p>

                </div>


                <div className="ai-reason">

                  <label>
                    Why this priority?
                  </label>

                  <p>
                    {selectedTicket.priority_reason ||
                      "Priority explanation is not available for this ticket."}
                  </p>

                </div>


                <div className="ai-decision">

                  <label>
                    Decision
                  </label>

                  <p>
                    {selectedTicket.explanation ||
                      "No AI decision explanation is available for this ticket."}
                  </p>

                </div>

              </div>


              {/* ==================================================
                  STATUS WORKFLOW
              ================================================== */}

              <div className="workflow">

                <label>
                  Update Status
                </label>


                <div className="workflow-buttons">

                  <button
                    disabled={
                      selectedTicket.status ===
                      "OPEN"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "OPEN"
                      )
                    }
                  >
                    Open
                  </button>


                  <button
                    disabled={
                      selectedTicket.status ===
                      "IN_PROGRESS"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "IN_PROGRESS"
                      )
                    }
                  >
                    In Progress
                  </button>


                  <button
                    disabled={
                      selectedTicket.status ===
                      "RESOLVED"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "RESOLVED"
                      )
                    }
                  >
                    Resolve
                  </button>

                </div>

              </div>

            </div>

          )}

        </aside>

      </main>


      {/* ======================================================
          CREATE TICKET MODAL
      ====================================================== */}

      {showCreateForm && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowCreateForm(false)
          }
        >

          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

                <h2>
                  Create New Ticket
                </h2>

                <p>
                  Classification and routing
                  happen automatically.
                </p>

              </div>


              <button
                className="close-button"
                onClick={() =>
                  setShowCreateForm(false)
                }
              >
                ×
              </button>

            </div>


            <form
              onSubmit={createTicket}
              className="ticket-form"
            >

              <label>

                Customer Name

                <input
                  type="text"
                  name="customer_name"
                  value={
                    form.customer_name
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Enter customer name"
                  required
                />

              </label>
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8002";

function App() {
  const [tickets, setTickets] = useState([]);
  const [allTickets, setAllTickets] = useState([]);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [search, setSearch] = useState("");

  const [selectedTicket, setSelectedTicket] = useState(null);

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    subject: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");


  // ============================================================
  // FETCH FILTERED TICKETS
  // ============================================================

  const fetchTickets = async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (statusFilter) {
        params.append("status", statusFilter);
      }

      if (priorityFilter) {
        params.append("priority", priorityFilter);
      }

      if (categoryFilter) {
        params.append("category", categoryFilter);
      }

      if (teamFilter) {
        params.append("assigned_team", teamFilter);
      }

      if (search) {
        params.append("search", search);
      }

      const query = params.toString();

      const response = await fetch(
        `${API_URL}/tickets/${query ? `?${query}` : ""}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch tickets");
      }

      const data = await response.json();

      setTickets(data);

      if (selectedTicket) {
        const updatedSelected = data.find(
          (ticket) => ticket.id === selectedTicket.id
        );

        if (updatedSelected) {
          setSelectedTicket(updatedSelected);
        }
      }

    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };


  // ============================================================
  // FETCH ALL TICKETS
  // Used for overall dashboard analytics
  // ============================================================

  const fetchAllTickets = async () => {
    try {
      const response = await fetch(
        `${API_URL}/tickets/`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to fetch dashboard data"
        );
      }

      const data = await response.json();

      setAllTickets(data);

    } catch (error) {
      console.error(
        "Error fetching dashboard data:",
        error
      );
    }
  };


  // ============================================================
  // LOAD DATA
  // ============================================================

  useEffect(() => {
    fetchTickets();
    fetchAllTickets();
  }, [
    statusFilter,
    priorityFilter,
    categoryFilter,
    teamFilter,
    search,
  ]);


  // ============================================================
  // OVERALL DASHBOARD COUNTS
  // ============================================================

  const totalTickets = allTickets.length;

  const openTickets = allTickets.filter(
    (ticket) =>
      ticket.status === "OPEN"
  ).length;

  const highPriorityTickets = allTickets.filter(
    (ticket) =>
      ticket.priority === "HIGH"
  ).length;

  const resolvedTickets = allTickets.filter(
    (ticket) =>
      ticket.status === "RESOLVED"
  ).length;


  // ============================================================
  // CATEGORY ANALYTICS
  // ============================================================

  const categoryCounts = {};

  allTickets.forEach((ticket) => {
    const category =
      ticket.category || "UNKNOWN";

    categoryCounts[category] =
      (categoryCounts[category] || 0) + 1;
  });


  // ============================================================
  // TEAM ANALYTICS
  // ============================================================

  const teamCounts = {};

  allTickets.forEach((ticket) => {
    const team =
      ticket.assigned_team || "UNASSIGNED";

    teamCounts[team] =
      (teamCounts[team] || 0) + 1;
  });


  // ============================================================
  // FORM INPUT
  // ============================================================

  const handleInputChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // ============================================================
  // CREATE TICKET
  // ============================================================

  const createTicket = async (event) => {
    event.preventDefault();

    setCreating(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tickets/`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "Failed to create ticket"
        );
      }

      setForm({
        customer_name: "",
        customer_email: "",
        subject: "",
        description: "",
      });

      setShowCreateForm(false);

      setMessage(
        `Ticket #${data.id} created successfully`
      );

      setSelectedTicket(data);

      await fetchTickets();
      await fetchAllTickets();

    } catch (error) {
      console.error(
        "Error creating ticket:",
        error
      );

      setMessage(
        error.message ||
        "Unable to create ticket"
      );

    } finally {
      setCreating(false);
    }
  };


  // ============================================================
  // UPDATE TICKET STATUS
  // ============================================================

  const updateStatus = async (
    ticketId,
    newStatus
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticketId}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update ticket"
        );
      }

      const updatedTicket =
        await response.json();

      setSelectedTicket(updatedTicket);

      await fetchTickets();
      await fetchAllTickets();

    } catch (error) {
      console.error(
        "Error updating ticket:",
        error
      );
    }
  };


  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setTeamFilter("");
  };


  // ============================================================
  // REFRESH EVERYTHING
  // ============================================================

  const refreshDashboard = () => {
    fetchTickets();
    fetchAllTickets();
  };


  return (
    <div className="app">


      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="header">

        <div>

          <h1>
            Intelligent Support Center
          </h1>

          <p>
            AI-powered ticket classification
            and routing
          </p>

        </div>


        <div className="header-actions">

          <button
            className="create-button"
            onClick={() => {
              setShowCreateForm(true);
              setMessage("");
            }}
          >
            + New Ticket
          </button>


          <div className="live-status">

            <span className="live-dot"></span>

            LIVE

          </div>

        </div>

      </header>


      {/* ======================================================
          MESSAGE
      ====================================================== */}

      {message && (
        <div className="message">
          {message}
        </div>
      )}


      {/* ======================================================
          SUMMARY CARDS
      ====================================================== */}

      <section className="summary-grid">

        <div className="summary-card">

          <span>
            Total Tickets
          </span>

          <strong>
            {totalTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            Open Tickets
          </span>

          <strong>
            {openTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            High Priority
          </span>

          <strong>
            {highPriorityTickets}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            Resolved
          </span>

          <strong>
            {resolvedTickets}
          </strong>

        </div>

      </section>


      {/* ======================================================
          OPERATIONAL ANALYTICS
      ====================================================== */}

      <section className="analytics-grid">


        {/* ====================================================
            CATEGORY DISTRIBUTION
        ==================================================== */}

        <div className="analytics-card">

          <div className="analytics-header">

            <div>

              <span className="analytics-label">
                DISTRIBUTION
              </span>

              <h2>
                Ticket Categories
              </h2>

            </div>

          </div>


          <div className="analytics-list">

            {Object.keys(categoryCounts).length === 0 ? (

              <p className="analytics-empty">
                No category data available.
              </p>

            ) : (

              Object.entries(categoryCounts)
                .sort(
                  (a, b) => b[1] - a[1]
                )
                .map(
                  ([category, count]) => (

                    <div
                      className="analytics-row"
                      key={category}
                    >

                      <span>
                        {category}
                      </span>

                      <strong>
                        {count}
                      </strong>

                    </div>

                  )
                )

            )}

          </div>

        </div>


        {/* ====================================================
            TEAM WORKLOAD
        ==================================================== */}

        <div className="analytics-card">

          <div className="analytics-header">

            <div>

              <span className="analytics-label">
                OPERATIONS
              </span>

              <h2>
                Team Workload
              </h2>

            </div>

          </div>


          <div className="analytics-list">

            {Object.keys(teamCounts).length === 0 ? (

              <p className="analytics-empty">
                No team data available.
              </p>

            ) : (

              Object.entries(teamCounts)
                .sort(
                  (a, b) => b[1] - a[1]
                )
                .map(
                  ([team, count]) => (

                    <div
                      className="analytics-row"
                      key={team}
                    >

                      <span>
                        {team}
                      </span>

                      <strong>
                        {count}
                      </strong>

                    </div>

                  )
                )

            )}

          </div>

        </div>

      </section>


      {/* ======================================================
          FILTERS
      ====================================================== */}

      <section className="filters">

        <h2>
          Ticket Queue
        </h2>


        <div className="filter-row">


          {/* SEARCH */}

          <input
            className="search-input"
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search tickets..."
          />


          {/* STATUS */}

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Statuses
            </option>

            <option value="OPEN">
              Open
            </option>

            <option value="IN_PROGRESS">
              In Progress
            </option>

            <option value="RESOLVED">
              Resolved
            </option>

          </select>


          {/* PRIORITY */}

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Priorities
            </option>

            <option value="HIGH">
              High
            </option>

            <option value="NORMAL">
              Normal
            </option>

          </select>


          {/* CATEGORY */}

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Categories
            </option>

            <option value="PAYMENT">
              Payment
            </option>

            <option value="ACCOUNT">
              Account
            </option>

            <option value="TECHNICAL">
              Technical
            </option>

            <option value="DELIVERY">
              Delivery
            </option>

            <option value="GENERAL">
              General
            </option>

          </select>


          {/* TEAM */}

          <select
            value={teamFilter}
            onChange={(event) =>
              setTeamFilter(
                event.target.value
              )
            }
          >

            <option value="">
              All Teams
            </option>

            <option value="Billing Team">
              Billing Team
            </option>

            <option value="Account Support">
              Account Support
            </option>

            <option value="Technical Support">
              Technical Support
            </option>

            <option value="Logistics Team">
              Logistics Team
            </option>

            <option value="General Support">
              General Support
            </option>

          </select>


          {/* CLEAR */}

          <button
            className="clear-button"
            onClick={clearFilters}
          >
            Clear
          </button>

        </div>

      </section>


      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="content">


        {/* ====================================================
            TICKET LIST
        ==================================================== */}

        <section className="ticket-list">

          <div className="section-header">

            <h2>
              Tickets
            </h2>


            <button
              className="refresh-button"
              onClick={refreshDashboard}
            >
              Refresh
            </button>

          </div>


          {loading ? (

            <div className="empty-state">
              Loading tickets...
            </div>

          ) : tickets.length === 0 ? (

            <div className="empty-state">
              No tickets found.
            </div>

          ) : (

            <div className="tickets">

              {tickets.map(
                (ticket) => (

                  <button
                    className={`ticket-row ${
                      selectedTicket?.id ===
                      ticket.id
                        ? "selected"
                        : ""
                    }`}
                    key={ticket.id}
                    onClick={() =>
                      setSelectedTicket(
                        ticket
                      )
                    }
                  >

                    <div className="ticket-id">
                      #{ticket.id}
                    </div>


                    <div className="ticket-main">

                      <strong>
                        {ticket.subject}
                      </strong>

                      <span>
                        {ticket.customer_name}
                      </span>

                    </div>


                    <div>

                      <span
                        className={`badge category-${ticket.category}`}
                      >
                        {ticket.category}
                      </span>

                    </div>


                    <div>

                      <span
                        className={`badge priority-${ticket.priority}`}
                      >
                        {ticket.priority}
                      </span>

                    </div>


                    <div className="team">

                      {ticket.assigned_team}

                    </div>


                    <div>

                      <span
                        className={`status status-${ticket.status}`}
                      >
                        {ticket.status.replace(
                          "_",
                          " "
                        )}
                      </span>

                    </div>

                  </button>

                )
              )}

            </div>

          )}

        </section>


        {/* ====================================================
            TICKET DETAILS
        ==================================================== */}

        <aside className="details">

          {!selectedTicket ? (

            <div className="details-empty">

              <h2>
                Ticket Details
              </h2>

              <p>
                Select a ticket to view
                its details.
              </p>

            </div>

          ) : (

            <div>


              {/* ----------------------------------------------
                  TICKET HEADER
              ---------------------------------------------- */}

              <div className="details-header">

                <div>

                  <span className="ticket-number">
                    Ticket #
                    {selectedTicket.id}
                  </span>

                  <h2>
                    {selectedTicket.subject}
                  </h2>

                </div>


                <span
                  className={`status status-${selectedTicket.status}`}
                >
                  {selectedTicket.status.replace(
                    "_",
                    " "
                  )}
                </span>

              </div>


              {/* ----------------------------------------------
                  CUSTOMER
              ---------------------------------------------- */}

              <div className="detail-block">

                <label>
                  Customer
                </label>

                <p>
                  {selectedTicket.customer_name}
                </p>

                <small>
                  {selectedTicket.customer_email}
                </small>

              </div>


              {/* ----------------------------------------------
                  DESCRIPTION
              ---------------------------------------------- */}

              <div className="detail-block">

                <label>
                  Description
                </label>

                <p>
                  {selectedTicket.description}
                </p>

              </div>


              {/* ----------------------------------------------
                  TICKET INFORMATION
              ---------------------------------------------- */}

              <div className="detail-grid">

                <div>

                  <label>
                    Category
                  </label>

                  <strong>
                    {selectedTicket.category}
                  </strong>

                </div>


                <div>

                  <label>
                    Priority
                  </label>

                  <strong>
                    {selectedTicket.priority}
                  </strong>

                </div>


                <div>

                  <label>
                    Assigned Team
                  </label>

                  <strong>
                    {selectedTicket.assigned_team}
                  </strong>

                </div>


                <div>

                  <label>
                    Created
                  </label>

                  <strong>
                    {new Date(
                      selectedTicket.created_at
                    ).toLocaleString()}
                  </strong>

                </div>

              </div>


              {/* ==================================================
                  AI ANALYSIS
              ================================================== */}

              <div className="ai-analysis">

                <div className="ai-analysis-header">

                  <div>

                    <span className="ai-label">
                      INTELLIGENCE
                    </span>

                    <h3>
                      AI Analysis
                    </h3>

                  </div>


                  <span className="ai-badge">
                    AUTO
                  </span>

                </div>


                {/* CATEGORY REASON */}

                <div className="ai-reason">

                  <label>
                    Why this category?
                  </label>

                  <p>
                    {selectedTicket.category_reason ||
                      "Classification explanation is not available for this ticket."}
                  </p>

                </div>


                {/* PRIORITY REASON */}

                <div className="ai-reason">

                  <label>
                    Why this priority?
                  </label>

                  <p>
                    {selectedTicket.priority_reason ||
                      "Priority explanation is not available for this ticket."}
                  </p>

                </div>


                {/* DECISION */}

                <div className="ai-decision">

                  <label>
                    Decision
                  </label>

                  <p>
                    {selectedTicket.explanation ||
                      "No AI decision explanation is available for this ticket."}
                  </p>

                </div>

              </div>


              {/* ==================================================
                  STATUS WORKFLOW
              ================================================== */}

              <div className="workflow">

                <label>
                  Update Status
                </label>


                <div className="workflow-buttons">

                  <button
                    disabled={
                      selectedTicket.status ===
                      "OPEN"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "OPEN"
                      )
                    }
                  >
                    Open
                  </button>


                  <button
                    disabled={
                      selectedTicket.status ===
                      "IN_PROGRESS"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "IN_PROGRESS"
                      )
                    }
                  >
                    In Progress
                  </button>


                  <button
                    disabled={
                      selectedTicket.status ===
                      "RESOLVED"
                    }
                    onClick={() =>
                      updateStatus(
                        selectedTicket.id,
                        "RESOLVED"
                      )
                    }
                  >
                    Resolve
                  </button>

                </div>

              </div>

            </div>

          )}

        </aside>

      </main>


      {/* ======================================================
          CREATE TICKET MODAL
      ====================================================== */}

      {showCreateForm && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowCreateForm(false)
          }
        >

          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >


            {/* ----------------------------------------------
                MODAL HEADER
            ---------------------------------------------- */}

            <div className="modal-header">

              <div>

                <h2>
                  Create New Ticket
                </h2>

                <p>
                  Classification and routing
                  happen automatically.
                </p>

              </div>


              <button
                className="close-button"
                onClick={() =>
                  setShowCreateForm(false)
                }
              >
                ×
              </button>

            </div>


            {/* ----------------------------------------------
                CREATE FORM
            ---------------------------------------------- */}

            <form
              onSubmit={createTicket}
              className="ticket-form"
            >

              <label>

                Customer Name

                <input
                  type="text"
                  name="customer_name"
                  value={
                    form.customer_name
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Enter customer name"
                  required
                />

              </label>


              <label>

                Customer Email

                <input
                  type="email"
                  name="customer_email"
                  value={
                    form.customer_email
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="customer@example.com"
                  required
                />

              </label>


              <label>

                Subject

                <input
                  type="text"
                  name="subject"
                  value={
                    form.subject
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Describe the issue"
                  required
                />

              </label>


              <label>

                Description

                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Explain the issue in detail..."
                  rows="5"
                  required
                />

              </label>


              {/* ----------------------------------------------
                  FORM ACTIONS
              ---------------------------------------------- */}

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowCreateForm(
                      false
                    )
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="submit-button"
                  disabled={creating}
                >
                  {creating
                    ? "Creating..."
                    : "Create Ticket"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;

              <label>

                Customer Email

                <input
                  type="email"
                  name="customer_email"
                  value={
                    form.customer_email
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="customer@example.com"
                  required
                />

              </label>


              <label>

                Subject

                <input
                  type="text"
                  name="subject"
                  value={
                    form.subject
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Describe the issue"
                  required
                />

              </label>


              <label>

                Description

                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Explain the issue in detail..."
                  rows="5"
                  required
                />

              </label>


              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowCreateForm(false)
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="submit-button"
                  disabled={creating}
                >
                  {creating
                    ? "Creating..."
                    : "Create Ticket"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;