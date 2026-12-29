import { render, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import MaintainItemDialog, { MaintainItemDialogMode } from './MaintainItemDialog';
import { PriceItem } from '../logic/PriceItem';

describe('MaintainItemDialog', () => {
  const onSaveItemMock = vi.fn();
  const onCancelDialogMock = vi.fn();

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders correctly in add mode', () => {
    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    expect(screen.getByRole("textbox", {name: 'Description'})).toBeInTheDocument();
    expect(screen.getByRole("textbox", {name: 'Item Size'})).toBeInTheDocument();
    expect(screen.getByRole("textbox", {name: 'Item Cost'})).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('renders correctly in edit mode', () => {
    const item = new PriceItem("Item description", 10, 20);

    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Edit}
        item={item}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    expect(screen.getByRole("textbox", {name: 'Description'})).toHaveValue(item.description);
    expect(screen.getByRole("textbox", {name: 'Item Size'})).toHaveValue(item.numberOfUnits.toString());
    expect(screen.getByRole("textbox", {name: 'Item Cost'})).toHaveValue(item.totalCost.toString());
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('calls onCancelDialog when cancel button is clicked', () => {
    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancelDialogMock).toHaveBeenCalledTimes(1);
  });

  test('calls onSaveItem when save button is clicked with valid inputs', () => {
    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    const descriptionInput = screen.getByRole("textbox", {name: 'Description'});
    const sizeInput = screen.getByRole("textbox", {name: 'Item Size'});
    const costInput = screen.getByRole("textbox", {name: 'Item Cost'});
    const saveButton = screen.getByText('Save');

    fireEvent.change(descriptionInput, { target: { value: 'Test Description' } });
    fireEvent.change(sizeInput, { target: { value: '10' } });
    fireEvent.change(costInput, { target: { value: '20' } });
    fireEvent.click(saveButton);

    expect(onSaveItemMock).toHaveBeenCalledTimes(1);
    expect(onSaveItemMock).toHaveBeenCalledWith('', 'Test Description', 10, 20);
  });

  test('does not call onSaveItem when save button is clicked with invalid inputs', () => {
    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    const saveButton = screen.getByText('Save');

    fireEvent.click(saveButton);

    expect(onSaveItemMock).not.toHaveBeenCalled();
  });

  test('sets decimal inputMode on the cost input element in add and edit modes', () => {
    const { rerender } = render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    const addCostInput = screen.getByRole("textbox", {name: 'Item Cost'});
    expect(addCostInput).toHaveAttribute('inputmode', 'decimal');
    expect(addCostInput.parentElement).not.toHaveAttribute('inputmode');

    const item = new PriceItem("Item description", 10, 19.99);
    rerender(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Edit}
        item={item}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    const editCostInput = screen.getByRole("textbox", {name: 'Item Cost'});
    expect(editCostInput).toHaveAttribute('inputmode', 'decimal');
    expect(editCostInput.parentElement).not.toHaveAttribute('inputmode');
  });

  test('accepts and saves decimal cost values', () => {
    render(
      <MaintainItemDialog
        mode={MaintainItemDialogMode.Add}
        item={undefined}
        currencySymbol="£"
        onSaveItem={onSaveItemMock}
        onCancelDialog={onCancelDialogMock}
      />
    );

    fireEvent.change(screen.getByRole("textbox", {name: 'Description'}), { target: { value: 'Coffee' } });
    fireEvent.change(screen.getByRole("textbox", {name: 'Item Size'}), { target: { value: '250' } });
    fireEvent.change(screen.getByRole("textbox", {name: 'Item Cost'}), { target: { value: '4.99' } });
    fireEvent.click(screen.getByText('Save'));

    expect(onSaveItemMock).toHaveBeenCalledTimes(1);
    expect(onSaveItemMock).toHaveBeenCalledWith('', 'Coffee', 250, 4.99);
  });
});
