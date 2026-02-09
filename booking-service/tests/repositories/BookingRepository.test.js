// Mock de Sequelize ANTES de importar el repositorio
jest.mock('../../src/config/database', () => ({
  define: jest.fn().mockReturnValue({}),
  transaction: jest.fn()
}));

jest.mock('../../src/domain/models/Booking.model');

const bookingRepository = require('../../src/domain/repositories/BookingRepository');
const Booking = require('../../src/domain/models/Booking.model');
const sequelize = require('../../src/config/database');

describe('BookingRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('cancelBookingWithCleanup - Transacción ACID', () => {
    it('debe cancelar reserva y limpiar canceladas en una transacción', async () => {
      const mockTransaction = {
        commit: jest.fn(),
        rollback: jest.fn()
      };

      const mockBooking = {
        id: '123',
        userId: 'user123',
        estado: 'activo',
        canceladaEn: null,
        save: jest.fn()
      };

      // Simular 6 reservas canceladas (debe eliminar 1)
      const mockCancelledBookings = Array.from({ length: 6 }, (_, i) => ({
        id: `cancelled-${i}`,
        userId: 'user123',
        estado: 'cancelada',
        canceladaEn: new Date(Date.now() - (6 - i) * 86400000)
      }));

      Booking.findOne = jest.fn().mockResolvedValue(mockBooking);
      Booking.findAll = jest.fn().mockResolvedValue(mockCancelledBookings);
      Booking.destroy = jest.fn().mockResolvedValue(1);

      const result = await bookingRepository.cancelBookingWithCleanup(
        'user123',
        '123',
        mockTransaction
      );

      // Verificar que se canceló la reserva
      expect(mockBooking.estado).toBe('cancelada');
      expect(mockBooking.canceladaEn).toBeDefined();
      expect(mockBooking.save).toHaveBeenCalledWith({ transaction: mockTransaction });

      // Verificar que se consultaron las canceladas
      expect(Booking.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user123', estado: 'cancelada' },
          transaction: mockTransaction
        })
      );

      // Verificar que se eliminó la más antigua (debe quedar solo 5)
      expect(Booking.destroy).toHaveBeenCalled();
      expect(result).toBe(mockBooking);
    });

    it('debe retornar null si la reserva no existe', async () => {
      const mockTransaction = {};
      Booking.findOne = jest.fn().mockResolvedValue(null);

      const result = await bookingRepository.cancelBookingWithCleanup(
        'user123',
        'nonexistent',
        mockTransaction
      );

      expect(result).toBeNull();
    });

    it('no debe eliminar canceladas si hay 5 o menos', async () => {
      const mockTransaction = {
        commit: jest.fn(),
        rollback: jest.fn()
      };

      const mockBooking = {
        id: '123',
        userId: 'user123',
        estado: 'activo',
        canceladaEn: null,
        save: jest.fn()
      };

      // Solo 5 canceladas (justo el límite)
      const mockCancelledBookings = Array.from({ length: 5 }, (_, i) => ({
        id: `cancelled-${i}`,
        userId: 'user123',
        estado: 'cancelada'
      }));

      Booking.findOne = jest.fn().mockResolvedValue(mockBooking);
      Booking.findAll = jest.fn().mockResolvedValue(mockCancelledBookings);
      Booking.destroy = jest.fn();

      await bookingRepository.cancelBookingWithCleanup(
        'user123',
        '123',
        mockTransaction
      );

      // No debe eliminar nada porque solo hay 5
      expect(Booking.destroy).not.toHaveBeenCalled();
    });
  });

  describe('CRUD Operations', () => {
    it('debe crear una reserva', async () => {
      const bookingData = {
        userId: 'user123',
        fecha: new Date(),
        servicio: 'Hotel Test',
        estado: 'activo'
      };

      const mockCreated = { id: '123', ...bookingData };
      Booking.create = jest.fn().mockResolvedValue(mockCreated);

      const result = await bookingRepository.create(bookingData);

      expect(Booking.create).toHaveBeenCalledWith(bookingData);
      expect(result).toEqual(mockCreated);
    });

    it('debe encontrar reservas por userId', async () => {
      const mockBookings = [{ id: '1' }, { id: '2' }];
      Booking.findAll = jest.fn().mockResolvedValue(mockBookings);

      const result = await bookingRepository.findByUserId('user123');

      expect(Booking.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user123' }
        })
      );
      expect(result).toEqual(mockBookings);
    });
  });
});
