export const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
} as const;

export const USER_ROLES = [USER_ROLE.attendee, USER_ROLE.organizer] as const;

export const BOOKING_STATUS = {
  confirmed: "confirmed",
  cancelled: "cancelled",
} as const;

export const COMMON_MESSAGE = {
  appName: "EventHive API",
  validationError: "Validation Error",
  invalidReference: "Invalid reference",
  invalidData: "Invalid data",
  internalServerError: "Internal Server Error",
  routeNotFound: "Route not found",
  malformedJsonBody:
    "Malformed JSON body. Check for trailing commas, single quotes, or missing braces.",
  eventCreateSuccess: "Event created successfully",
  eventListSuccess: "Events retrieved successfully",
  eventGetSuccess: "Event retrieved successfully",
  eventUpdateSuccess: "Event updated successfully",
  eventDeleteSuccess: "Event deleted successfully",
  eventNotFound: "Event not found",
  eventUpdateForbidden: "You are not allowed to update this event",
  eventDeleteForbidden: "You are not allowed to delete this event",
  bookingListSuccess: "Bookings retrieved successfully",
  bookingNotFound: "Booking not found",
  bookingCancelForbidden: "You are not allowed to cancel this booking",
} as const;

export const AUTH_MESSAGE = {
  missingOrInvalidToken: "Missing/invalid token",
  tokenExpired: "Token expired",
  invalidCredentials: "Invalid email or password",
  emailAlreadyRegistered: "Email already registered",
  signupSuccess: "User registered successfully",
  loginSuccess: "Login successful",
} as const;

export const AUTH_VALIDATION_MESSAGE = {
  nameRequired: "Name is required",
  emailRequired: "Email is required",
  invalidEmail: "Invalid email address",
  passwordRequired: "Password is required",
  invalidRole: "Role must be attendee or organizer",
} as const;

export const EVENT_MESSAGE = {
  seatsLessThanSold:
    "Total seats cannot be less than the number of tickets already sold",
  hasConfirmedBookings:
    "Event cannot be deleted because it has confirmed bookings",
} as const;

export const COMMON_VALIDATION_MESSAGE = {
  eventIdRequired: "Event id is required",
  eventIdPositiveInteger: "Event id must be a positive integer",
} as const;

export const EVENT_VALIDATION_MESSAGE = {
  searchMustBeString: "Search must be a string",
  titleRequired: "Title is required",
  titleTooLong: "Title must be at most 255 characters",
  descriptionRequired: "Description is required",
  categoryRequired: "Category is required",
  categoryTooLong: "Category must be at most 100 characters",
  dateRequired: "Date is required",
  invalidDate: "Date must be a valid ISO 8601 date",
  locationRequired: "Location is required",
  totalSeatsRequired: "Total seats is required",
  totalSeatsInteger: "Total seats must be an integer",
  totalSeatsPositive: "Total seats must be greater than 0",
  totalSeatsTooLarge: "Total seats is too large",
  priceRequired: "Price is required",
  priceFinite: "Price must be a finite number",
  priceNonNegative: "Price must be 0 or greater",
  priceTooLarge: "Price is too large",
  priceDecimalPlaces: "Price must have at most 2 decimal places",
  atLeastOneField: "At least one field is required",
} as const;

export const BOOKING_MESSAGE = {
  createSuccess: "Tickets booked successfully",
  cancelSuccess: "Booking cancelled successfully",
  ownEvent: "Organizers cannot book their own events",
  eventPassed: "Event has already passed",
  insufficientSeats: "Insufficient available seats for this event",
  totalPriceTooLarge: "Total price is too large",
  alreadyCancelled: "Booking is already cancelled",
} as const;

export const BOOKING_VALIDATION_MESSAGE = {
  idRequired: "Booking id is required",
  idPositiveInteger: "Booking id must be a positive integer",
  eventIdInteger: "Event id must be an integer",
  eventIdTooLarge: "Event id is too large",
  ticketsRequired: "Tickets booked is required",
  ticketsInteger: "Tickets booked must be an integer",
  ticketsMinimum: "Tickets booked must be at least 1",
  ticketsTooLarge: "Tickets booked is too large",
} as const;

export const AUTHORIZATION_MESSAGE = {
  organizerOnly: "Caller is not an organizer",
} as const;
