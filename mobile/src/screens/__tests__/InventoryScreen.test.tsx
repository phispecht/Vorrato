import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { addItem, getItems } from '../../services/database';
import type { InventoryItem } from '../../types/inventory';
import InventoryScreen from '../InventoryScreen';

// The screen is tested on its own: the database connection and the query are replaced.
jest.mock('expo-sqlite', () => ({ useSQLiteContext: jest.fn() }));
jest.mock('expo-image-picker', () => ({}));
jest.mock('../../services/database', () => ({ addItem: jest.fn(), getItems: jest.fn() }));
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

function items(name: string): InventoryItem[] {
  return [
    { id: name, name, quantity: 1, unit: 'l', category: 'Dairy', updatedAt: '', deletedAt: null },
  ];
}

// A query that finishes only when the test says so.
function pendingQuery() {
  let resolve!: (result: InventoryItem[]) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<InventoryItem[]>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// Gives the screen a (fake) database connection. A new object means a new connection.
function connect() {
  jest.mocked(useSQLiteContext).mockReturnValue({} as ReturnType<typeof useSQLiteContext>);
}

describe('InventoryScreen', () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    connect();
  });

  afterEach(() => consoleError.mockRestore());

  it('shows the items from the database under their category', async () => {
    jest.mocked(getItems).mockResolvedValue(items('Milk'));
    await render(<InventoryScreen />);

    expect(await screen.findByText('Milk')).toBeOnTheScreen();
    expect(screen.getByText('Dairy')).toBeOnTheScreen();
  });

  it('opens the photo screen and closes it again', async () => {
    jest.mocked(getItems).mockResolvedValue(items('Milk'));
    await render(<InventoryScreen />);
    expect(screen.queryByText('Take photo')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Add groceries'));
    expect(screen.getByText('Take photo')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Close'));
    expect(screen.queryByText('Take photo')).not.toBeOnTheScreen();
  });

  it('reloads the list after an item was added manually', async () => {
    jest.mocked(getItems).mockResolvedValueOnce(items('Milk'));
    jest.mocked(getItems).mockResolvedValueOnce(items('Cheese'));
    await render(<InventoryScreen />);

    await fireEvent.press(screen.getByText('Add manually'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Cheese');
    await fireEvent.press(screen.getByText('Save'));

    expect(addItem).toHaveBeenCalled();
    expect(await screen.findByText('Cheese')).toBeOnTheScreen();
    expect(screen.queryByText('Save')).not.toBeOnTheScreen();
  });

  it('closes the form on Cancel without reloading', async () => {
    jest.mocked(getItems).mockResolvedValue(items('Milk'));
    await render(<InventoryScreen />);

    await fireEvent.press(screen.getByText('Add manually'));
    await fireEvent.press(screen.getByText('Cancel'));

    expect(screen.queryByText('Save')).not.toBeOnTheScreen();
    expect(getItems).toHaveBeenCalledTimes(1);
  });

  it('ignores a late result from an old connection', async () => {
    const oldQuery = pendingQuery();
    jest.mocked(getItems).mockReturnValueOnce(oldQuery.promise);
    await render(<InventoryScreen />);

    jest.mocked(getItems).mockResolvedValueOnce(items('New milk'));
    connect();
    await screen.rerender(<InventoryScreen />);
    await act(async () => oldQuery.resolve(items('Old milk')));

    expect(screen.getByText('New milk')).toBeOnTheScreen();
    expect(screen.queryByText('Old milk')).not.toBeOnTheScreen();
  });

  it('ignores an error from an old connection', async () => {
    const oldQuery = pendingQuery();
    jest.mocked(getItems).mockReturnValueOnce(oldQuery.promise);
    await render(<InventoryScreen />);

    jest.mocked(getItems).mockResolvedValueOnce(items('Milk'));
    connect();
    await screen.rerender(<InventoryScreen />);
    await act(async () => oldQuery.reject(new Error('Access to closed resource')));

    expect(consoleError).not.toHaveBeenCalled();
  });

  it('reports an error from the current connection', async () => {
    const error = new Error('no such table');
    jest.mocked(getItems).mockRejectedValue(error);
    await render(<InventoryScreen />);

    expect(consoleError).toHaveBeenCalledWith(error);
  });
});
