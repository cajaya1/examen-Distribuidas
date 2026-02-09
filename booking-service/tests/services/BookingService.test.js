const bookingService = require('../../src/application/services/BookingService');
const bookingRepository = require('../../src/domain/repositories/BookingRepository');

// Mock del repositorio
jest.mock('../../src/domain/repositories/BookingRepository');

describe('BookingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createBooking', () => {
    it('debe crear una reserva correctamente', async () => {
      const mockBooking = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        userId: 'user123',
        fecha: new Date('2026-03-15T10:00:00Z'),
        servicio: 'Hotel Paradise',
        estado: 'activo',
        toJSON: function() { return { ...this }; }
      };

      bookingRepository.create.mockResolvedValue(mockBooking);

      const result = await bookingService.createBooking(
        'user123',
        '2026-03-15T10:00:00',
        'Hotel Paradise'
      );

      expect(result.userId).toBe('user123');
      expect(result.servicio).toBe('Hotel Paradise');
      expect(result.estado).toBe('activo');
      expect(result.fechaFormateada).toBeDefined();
      expect(bookingRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user123',
          servicio: 'Hotel Paradise',
          estado: 'activo'
        })
      );
    });
  });

  describe('cancelBooking', () => {
    it('debe cancelar una reserva y mantener máximo 5 canceladas', async () => {
      const mockBooking = {
        id: '123',
        userId: 'user123',
        fecha: new Date(),
        servicio: 'Hotel Test',
        estado: 'cancelada',
        canceladaEn: new Date(),
        toJSON: function() { return { ...this }; }
      };

      const mockTransaction = {
        commit: jest.fn(),
        rollback: jest.fn()
      };

      bookingRepository.getTransaction.mockResolvedValue(mockTransaction);
      bookingRepository.cancelBookingWithCleanup.mockResolvedValue(mockBooking);

      const result = await bookingService.cancelBooking('user123', '123');

      expect(result.estado).toBe('cancelada');
      expect(result.canceladaEn).toBeDefined();
      expect(mockTransaction.commit).toHaveBeenCalled();
      expect(bookingRepository.cancelBookingWithCleanup).toHaveBeenCalledWith(
        'user123',
        '123',
        mockTransaction
      );
    });

    it('debe hacer rollback si la reserva no existe', async () => {
      const mockTransaction = {
        commit: jest.fn(),
        rollback: jest.fn()
      };

      bookingRepository.getTransaction.mockResolvedValue(mockTransaction);
      bookingRepository.cancelBookingWithCleanup.mockResolvedValue(null);

      await expect(
        bookingService.cancelBooking('user123', 'nonexistent')
      ).rejects.toThrow('Reserva no encontrada');

      expect(mockTransaction.rollback).toHaveBeenCalled();
      expect(mockTransaction.commit).not.toHaveBeenCalled();
    });
  });

  describe('getBookingsByUserId', () => {
    it('debe obtener todas las reservas de un usuario', async () => {
      const mockBookings = [
        {
          id: '1',
          userId: 'user123',
          fecha: new Date(),
          servicio: 'Hotel 1',
          estado: 'activo',
          toJSON: function() { return { ...this }; }
        },
        {
          id: '2',
          userId: 'user123',
          fecha: new Date(),
          servicio: 'Hotel 2',
          estado: 'cancelada',
          toJSON: function() { return { ...this }; }
        }
      ];

      bookingRepository.findByUserId.mockResolvedValue(mockBookings);

      const result = await bookingService.getBookingsByUserId('user123');

      expect(result).toHaveLength(2);
      expect(result[0].fechaFormateada).toBeDefined();
      expect(result[1].fechaFormateada).toBeDefined();
    });
  });

  describe('getUpcomingBookings', () => {
    it('debe obtener las próximas 5 reservas activas', async () => {
      const mockBookings = [
        {
          id: '1',
          userId: 'user123',
          fecha: new Date(Date.now() + 86400000), // mañana
          servicio: 'Hotel Future',
          estado: 'activo',
          toJSON: function() { return { ...this }; }
        }
      ];

      bookingRepository.findUpcomingByUserId.mockResolvedValue(mockBookings);

      const result = await bookingService.getUpcomingBookings('user123', 5);

      expect(result).toHaveLength(1);
      expect(result[0].estado).toBe('activo');
      expect(bookingRepository.findUpcomingByUserId).toHaveBeenCalledWith('user123', 5);
    });
  });

  describe('deleteBooking', () => {
    it('debe eliminar una reserva si pertenece al usuario', async () => {
      const mockBooking = {
        id: '123',
        userId: 'user123',
        fecha: new Date(),
        servicio: 'Hotel Test',
        estado: 'activo',
        toJSON: function() { return { ...this }; }
      };

      bookingRepository.findByUserIdAndId.mockResolvedValue(mockBooking);
      bookingRepository.delete.mockResolvedValue(1);

      const result = await bookingService.deleteBooking('user123', '123');

      expect(result.id).toBe('123');
      expect(bookingRepository.delete).toHaveBeenCalledWith('123');
    });

    it('debe lanzar error si la reserva no existe o no pertenece al usuario', async () => {
      bookingRepository.findByUserIdAndId.mockResolvedValue(null);

      await expect(
        bookingService.deleteBooking('user123', 'nonexistent')
      ).rejects.toThrow('Reserva no encontrada');
    });
  });
});
