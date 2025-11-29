import { initializeEvent, getEventDetails } from '../../src/services/eventService.js';

describe('Event Service', () => {
  it('should initialize an event with a given number of tickets', () => {
    const totalTickets = 100;
    initializeEvent(totalTickets);

    const eventDetails = getEventDetails();

    expect(eventDetails.totalTickets).toBe(totalTickets);
    expect(eventDetails.availableTickets).toBe(totalTickets);
    expect(eventDetails.bookedUsers.size).toBe(0);
    expect(eventDetails.waitingList.length).toBe(0);
  });
});