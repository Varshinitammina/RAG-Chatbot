
import { useRef, useState } from "react";
import "./App.css";

function App() {
  const fileInput = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [activeDocument, setActiveDocument] = useState(null);
  const [page, setPage] = useState("home");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [dragging, setDragging] = useState(false);

  // Upload PDF
  const handleFiles = (files) => {
    Array.from(files).forEach((file) => {
      if (file.type !== "application/pdf") {
        alert("Please upload PDF files only.");
        return;
      }

      const duplicate = documents.some(
        (doc) => doc.name === file.name
      );

      if (duplicate) {
        const replace = window.confirm(
          `${file.name} already exists. Replace it?`
        );

        if (!replace) return;
      }

      const newDocument = {
        id: crypto.randomUUID(),
        name: file.name,
        file,
        date: new Date().toLocaleDateString(),
        pages: "—",
        status: "Uploaded",
      };

      setDocuments((previous) => {
        const filtered = previous.filter(
          (doc) => doc.name !== file.name
        );
        return [...filtered, newDocument];
      });
    });
  };

  // Train document - temporary frontend demonstration
  const handleTrain = (id) => {
    setDocuments((previous) =>
      previous.map((doc) =>
        doc.id === id ? { ...doc, status: "Training" } : doc
      )
    );

    setTimeout(() => {
      setDocuments((previous) =>
        previous.map((doc) =>
          doc.id === id ? { ...doc, status: "Trained" } : doc
        )
      );
    }, 2000);
  };

  // Delete document
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    setDocuments((previous) =>
      previous.filter((doc) => doc.id !== id)
    );

    if (activeDocument?.id === id) {
      setActiveDocument(null);
      setMessages([]);
      setPage("documents");
    }
  };

  // Open chat
  const openChat = (doc) => {
    if (doc.status !== "Trained") {
      alert("Please train this document before chatting.");
      return;
    }

    setActiveDocument(doc);
    setMessages([]);
    setQuestion("");
    setPage("chat");
  };

  // Send question - temporary frontend demonstration
  const handleSend = () => {
    if (!question.trim()) return;

    const currentQuestion = question.trim();

    const updatedMessages = [
      ...messages,
      { role: "user", text: currentQuestion },
      {
        role: "bot",
        text: "Backend is not connected yet. We will connect the RAG API in the next stage.",
      },
    ];

    setMessages(updatedMessages);

    setChatHistory((previous) => {
      const existingIndex = previous.findIndex(
        (chat) => chat.documentId === activeDocument?.id
      );

      const newChat = {
        documentId: activeDocument?.id,
        documentName: activeDocument?.name,
        messages: updatedMessages,
        updatedAt: new Date().toLocaleString(),
      };

      if (existingIndex !== -1) {
        const updated = [...previous];
        updated[existingIndex] = newChat;
        return updated;
      }

      return [...previous, newChat];
    });

    setQuestion("");
  };

  // Open previous chat
  const openPreviousChat = (chat) => {
    const doc = documents.find(
      (item) => item.id === chat.documentId
    );

    if (!doc) {
      alert("This document is no longer available.");
      return;
    }

    setActiveDocument(doc);
    setMessages(chat.messages);
    setQuestion("");
    setPage("chat");
  };

  // Clear chat
  const clearChat = () => {
    setMessages([]);

    setChatHistory((previous) =>
      previous.filter(
        (chat) => chat.documentId !== activeDocument?.id
      )
    );
  };

  const statusClass = (status) =>
    status.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">

        <div className="logo" onClick={() => setPage("home")}>
          <span className="logo-icon">▱</span>
          <span>RAG PDF Chat</span>
        </div>

        <div className="nav-links">

          <button
            className={page === "home" ? "active" : ""}
            onClick={() => setPage("home")}
          >
            ⌂ Home
          </button>

          <button
            className={page === "documents" ? "active" : ""}
            onClick={() => setPage("documents")}
          >
            ▤ Documents
          </button>

          <button
            className={page === "recent" ? "active" : ""}
            onClick={() => setPage("recent")}
          >
            ◷ Recent Chats
          </button>

          <button
            className={page === "about" ? "active" : ""}
            onClick={() => setPage("about")}
          >
            ⓘ About
          </button>

        </div>

        <button
          className="nav-start"
          onClick={() => fileInput.current.click()}
        >
          Start Chatting →
        </button>

      </nav>

      {/* HIDDEN PDF INPUT */}
      <input
        type="file"
        accept=".pdf,application/pdf"
        ref={fileInput}
        hidden
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* HOME PAGE */}
      {page === "home" && (
        <>
          <section className="hero">

            <div className="hero-badge">
              ✨ AI-Powered Document Intelligence
            </div>

            <h1>
              Chat with Your <span>PDF Documents</span>
              <br />
              Using AI
            </h1>

            <p className="hero-description">
              Upload any PDF and instantly get accurate answers
              to your questions.
              <br />
              Powered by Retrieval Augmented Generation for
              precise, context-aware responses.
            </p>

            <div className="hero-features">
              <span>▤ PDF Analysis</span>
              <span>✧ AI Understanding</span>
              <span>ϟ Instant Answers</span>
            </div>

            <button
              className="primary-button"
              onClick={() => fileInput.current.click()}
            >
              ▣ Let's Get Started - Upload Your First Document →
            </button>

            <div className="stats">
              <div>
                <h2>100%</h2>
                <p>Open Source</p>
              </div>

              <div>
                <h2>AI</h2>
                <p>Powered</p>
              </div>

              <div>
                <h2>50MB</h2>
                <p>Max File Size</p>
              </div>

              <div>
                <h2>RAG</h2>
                <p>Technology</p>
              </div>
            </div>

          </section>

          {renderDocuments()}
        </>
      )}

      {/* DOCUMENTS PAGE */}
      {page === "documents" && (
        <main className="main-content">
          {renderDocuments()}
        </main>
      )}

      {/* RECENT CHATS PAGE */}
      {page === "recent" && (
        <main className="main-content">

          <div className="section-heading">
            <div>
              <h2>Recent Chats</h2>
              <p>Continue your recent PDF conversations.</p>
            </div>
          </div>

          {chatHistory.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◷</div>
              <h3>No recent chats yet</h3>
              <p>Your conversations will appear here.</p>
            </div>
          ) : (
            <div className="document-list">
              {chatHistory.map((chat) => (
                <div className="document-card" key={chat.documentId}>
                  <div className="pdf-icon">PDF</div>

                  <div className="document-info">
                    <h3>{chat.documentName}</h3>
                    <p>
                      {chat.messages.length / 2} questions · {chat.updatedAt}
                    </p>
                  </div>

                  <button
                    className="chat-button"
                    onClick={() => openPreviousChat(chat)}
                  >
                    Continue Chat →
                  </button>
                </div>
              ))}
            </div>
          )}

        </main>
      )}

      {/* ABOUT PAGE */}
      {page === "about" && (
        <main className="main-content">

          <div className="section-heading">
            <div>
              <h2>About RAG PDF Chat</h2>
              <p>Your AI-powered PDF document assistant.</p>
            </div>
          </div>

          <div className="empty-state">
            <div className="empty-icon">✧</div>

            <h2>Chat with your PDF using AI</h2>

            <p>
              RAG PDF Chat allows users to upload PDF documents,
              train them and ask questions based on their content.
            </p>

            <h3>Technologies Used</h3>

            <div className="hero-features">
              <span>React JS</span>
              <span>Python</span>
              <span>FastAPI</span>
              <span>LangChain</span>
              <span>ChromaDB</span>
              <span>Sentence Transformers</span>
              <span>Groq LLM</span>
            </div>

            <p>
              Built as a learning project to understand
              Retrieval-Augmented Generation (RAG).
            </p>
          </div>

        </main>
      )}

      {/* CHAT PAGE */}
      {page === "chat" && (
        <main className="chat-page">

          <div className="chat-header">

            <button
              className="back-button"
              onClick={() => setPage("documents")}
            >
              ← Back
            </button>

            <div>
              <h2>Chat with your PDF</h2>
              <p>{activeDocument?.name}</p>
            </div>

            <button
              className="clear-button"
              onClick={clearChat}
            >
              Clear Chat
            </button>

          </div>

          <div className="chat-messages">

            {messages.length === 0 ? (
              <div className="chat-welcome">
                <div className="bot-icon">✧</div>
                <h2>How can I help you?</h2>
                <p>
                  Ask questions about your uploaded PDF document.
                </p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  className={`message ${message.role}`}
                  key={index}
                >
                  {message.role === "bot" ? "✧ " : "You: "}
                  {message.text}
                </div>
              ))
            )}

          </div>

          <div className="chat-input-area">

            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Ask anything about your PDF..."
            />

            <button
              onClick={handleSend}
              disabled={!question.trim()}
            >
              Send ↑
            </button>

          </div>

        </main>
      )}

    </div>
  );

  // DOCUMENT LIST COMPONENT
  function renderDocuments() {
    return (
      <section className="main-content">

        <div className="section-heading">

          <div>
            <h2>Manage Your Documents</h2>
            <p>Upload, train and chat with your PDF documents.</p>
          </div>

          <button
            className="upload-button"
            onClick={() => fileInput.current.click()}
          >
            + Upload PDF
          </button>

        </div>

        <div
          className={`upload-area ${dragging ? "drag-active" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInput.current.click()}
        >
          <div className="upload-icon">↑</div>
          <h3>Upload Your PDF Document</h3>
          <p>
            Drag and drop your PDF here or{" "}
            <span>browse files</span>
          </p>
          <small>PDF files only • Maximum size 50MB</small>
        </div>

        <div className="documents-header">
          <h2>Your Documents</h2>
          <span>{documents.length} Documents</span>
        </div>

        {documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">▤</div>
            <h3>No documents uploaded yet</h3>
            <p>Upload your first PDF to get started.</p>
          </div>
        ) : (
          <div className="document-list">

            {documents.map((doc) => (
              <div className="document-card" key={doc.id}>

                <div className="pdf-icon">PDF</div>

                <div className="document-info">
                  <h3>{doc.name}</h3>
                  <p>
                    Uploaded: {doc.date} · Pages: {doc.pages}
                  </p>
                </div>

                <span className={`status ${statusClass(doc.status)}`}>
                  {doc.status === "Training" && (
                    <span className="spinner"></span>
                  )}
                  {doc.status}
                </span>

                <div className="document-actions">

                  <button
                    className="train-button"
                    disabled={
                      doc.status === "Training" ||
                      doc.status === "Trained"
                    }
                    onClick={() => handleTrain(doc.id)}
                  >
                    {doc.status === "Training"
                      ? "Training..."
                      : doc.status === "Trained"
                      ? "Trained"
                      : "Train"}
                  </button>

                  <button
                    className="chat-button"
                    disabled={doc.status !== "Trained"}
                    onClick={() => openChat(doc)}
                  >
                    Chat
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(doc.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>
    );
  }
}

export default App;
