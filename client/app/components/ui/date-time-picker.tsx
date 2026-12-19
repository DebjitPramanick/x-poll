'use client';

import { format } from 'date-fns';
import { CalendarIcon, Clock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';

interface DateTimePickerProps {
  id?: string;
  value?: Date;
  onChange: (value: Date | undefined) => void;
  placeholder?: string;
  timeLabel?: string;
  disabled?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

export function DateTimePicker({
  id,
  value,
  onChange,
  placeholder = 'Select date',
  timeLabel = 'Time',
  disabled = false,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: DateTimePickerProps) {
  const time = value ? format(value, 'HH:mm') : '09:00';

  const handleDateChange = (selectedDate: Date | undefined) => {
    if (!selectedDate) {
      onChange(undefined);
      return;
    }

    const updatedDate = new Date(selectedDate);

    if (value) {
      updatedDate.setHours(value.getHours(), value.getMinutes(), 0, 0);
    } else {
      updatedDate.setHours(9, 0, 0, 0);
    }

    onChange(updatedDate);
  };

  const handleTimeChange = (newTime: string) => {
    if (!value) return;

    const [hours, minutes] = newTime.split(':').map(Number);

    const updatedDate = new Date(value);
    updatedDate.setHours(hours, minutes, 0, 0);

    onChange(updatedDate);
  };

  return (
    <div className="flex flex-col gap-3">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              id={id}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              disabled={disabled}
              className="justify-start"
            />
          }
        >
          <CalendarIcon className="size-4" />
          {value ? format(value, 'PPP') : placeholder}
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleDateChange}
            disabled={disabled}
          />
        </PopoverContent>
      </Popover>

      <div className="flex items-center gap-2">
        <Clock className="text-muted-foreground size-4" />

        <Input
          id={id ? `${id}-time` : undefined}
          type="time"
          aria-label={timeLabel}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          value={time}
          disabled={disabled || !value}
          onChange={(e) => handleTimeChange(e.target.value)}
        />
      </div>
    </div>
  );
}
