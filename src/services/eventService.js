let event = null;

export const initializeEvent = (totalTickets) => {
  event = {
    totalTickets,
    availableTickets: totalTickets,
    bookedUsers: new Set(),
    waitingList: [],
  };
};

export const getEventDetails = () => {
  return event;
};

export const addToWaitingList = (userId) => {
  if (event) {
    event.waitingList.push(userId);
  }
};

export const getNextInWaitingList = () => {
  if (event && event.waitingList.length > 0) {
    return event.waitingList.shift();
  }
  return null;
};
