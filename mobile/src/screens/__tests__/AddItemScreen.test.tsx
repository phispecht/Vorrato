import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { addItem } from '../../services/database';
import AddItemScreen from '../AddItemScreen';

jest.mock('expo-sqlite', () => {
  const db = {};
  return { useSQLiteContext: () => db };
});
jest.mock('../../services/database', () => ({ addItem: jest.fn() }));
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

const type = (field: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(field), text);
const press = (label: string) => fireEvent.press(screen.getByText(label));

describe('AddItemScreen', () => {
  const onClose = jest.fn();
  const onSaved = jest.fn();

  beforeEach(async () => {
    jest.resetAllMocks();
    await render(<AddItemScreen onClose={onClose} onSaved={onSaved} />);
  });

  it('saves the entered values', async () => {
    await type('Name', 'Cheese');
    await type('Quantity', '1,5');
    await press('kg');
    await type('Category', 'Dairy');
    await press('Save');

    expect(addItem).toHaveBeenCalledWith(expect.anything(), {
      name: 'Cheese',
      quantity: 1.5,
      unit: 'kg',
      category: 'Dairy',
    });
    expect(onSaved).toHaveBeenCalled();
  });

  it('starts with 1 pcs and an empty category', async () => {
    await type('Name', 'Lemon');
    await press('Save');

    expect(addItem).toHaveBeenCalledWith(expect.anything(), {
      name: 'Lemon',
      quantity: 1,
      unit: 'pcs',
      category: '',
    });
  });

  it('requires a name', async () => {
    await type('Name', '   ');
    await press('Save');

    expect(screen.getByText('Enter a name.')).toBeOnTheScreen();
    expect(addItem).not.toHaveBeenCalled();
  });

  it('requires a quantity above zero', async () => {
    await type('Name', 'Lemon');
    await type('Quantity', '0');
    await press('Save');

    expect(screen.getByText('Enter a quantity above zero, for example 1,5.')).toBeOnTheScreen();
    expect(addItem).not.toHaveBeenCalled();
  });

  it('keeps the input and allows another try when saving fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.mocked(addItem).mockRejectedValueOnce(new Error('disk full'));
    await type('Name', 'Lemon');
    await press('Save');

    expect(screen.getByText('The item could not be saved. Try again.')).toBeOnTheScreen();
    expect(screen.getByLabelText('Name').props.value).toBe('Lemon');
    expect(onSaved).not.toHaveBeenCalled();

    await press('Save');
    expect(onSaved).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('saves only once when Save is tapped twice', async () => {
    let finishSaving = () => {};
    jest.mocked(addItem).mockReturnValue(new Promise<void>((resolve) => (finishSaving = resolve)));
    await type('Name', 'Lemon');

    // press() resolves only when saving has finished, so it is awaited at the end.
    const firstTap = press('Save');
    await waitFor(() => expect(addItem).toHaveBeenCalled());
    const secondTap = press('Save');
    finishSaving();
    await Promise.all([firstTap, secondTap]);

    expect(addItem).toHaveBeenCalledTimes(1);
  });

  it('closes without saving on Cancel', async () => {
    await press('Cancel');

    expect(onClose).toHaveBeenCalled();
    expect(addItem).not.toHaveBeenCalled();
  });
});
