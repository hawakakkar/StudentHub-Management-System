export const COMMUNICATION_KEY = "edusphere_communication_v1";

export const MESSAGE_TYPES = {
  VIDEO_FEEDBACK: "video_feedback",
  VIDEO_QUESTION: "video_question",
  COURSE_FEEDBACK: "course_feedback",
  GENERAL_FEEDBACK: "general_feedback",
  CONTACT: "contact_message",
};

export const MESSAGE_STATUSES = {
  PENDING: "pending",
  PUBLISHED: "published",
  HIDDEN: "hidden",
  RESOLVED: "resolved",
  REJECTED: "rejected",
};

export const loadMessages = () => {
  try {
    const raw = localStorage.getItem(COMMUNICATION_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error loading communication messages:", error);
    return [];
  }
};

export const saveMessages = (messages) => {
  try {
    localStorage.setItem(COMMUNICATION_KEY, JSON.stringify(messages));

    window.dispatchEvent(new Event("communicationUpdated"));

    return true;
  } catch (error) {
    console.error("Error saving communication messages:", error);
    return false;
  }
};

export const addMessage = (message) => {
  const messages = loadMessages();

  const newMessage = {
    id: crypto.randomUUID(),
    type: MESSAGE_TYPES.GENERAL_FEEDBACK,
    status: MESSAGE_STATUSES.PENDING,
    name: "",
    email: "",
    subject: "",
    message: "",
    courseId: null,
    lessonId: null,
    videoId: null,
    replies: [],
    emailDelivery: {
      status: "not_sent",
      sentAt: null,
      error: null,
    },
    createdAt: new Date().toISOString(),
    ...message,
  };

  const updated = [newMessage, ...messages];

  return saveMessages(updated) ? newMessage : null;
};

export const updateMessage = (id, changes) => {
  const messages = loadMessages();

  const updated = messages.map((message) =>
    message.id === id
      ? { ...message, ...changes, updatedAt: new Date().toISOString() }
      : message,
  );

  return saveMessages(updated);
};

export const deleteMessage = (id) => {
  const messages = loadMessages();

  return saveMessages(messages.filter((message) => message.id !== id));
};

export const addReply = (id, replyText, adminName = "Admin") => {
  const messages = loadMessages();

  const updated = messages.map((message) => {
    if (message.id !== id) return message;

    const reply = {
      id: crypto.randomUUID(),
      text: replyText,
      adminName,
      createdAt: new Date().toISOString(),
      emailDelivery: {
        status: "not_sent",
        sentAt: null,
        error: null,
      },
    };

    return {
      ...message,
      replies: [...(message.replies || []), reply],
      status:
        message.type === MESSAGE_TYPES.CONTACT
          ? MESSAGE_STATUSES.RESOLVED
          : MESSAGE_STATUSES.PUBLISHED,
      updatedAt: new Date().toISOString(),
    };
  });

  return saveMessages(updated);
};
