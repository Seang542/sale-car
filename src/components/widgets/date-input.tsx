"use client"

// Ported from stmtl-web (src/components/widgets/date-input.tsx): next-intl → props, Radix asChild → Base UI render.

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type KeyboardEvent } from "react"
import { format, parseISO, isValid } from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { Matcher } from "react-day-picker"

interface DateInputProps {
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  id?: string
  minDate?: Date | string
  maxDate?: Date | string
  disabled?: boolean
  showTime?: boolean
  showSeconds?: boolean
  minDateTime?: Date | string
  maxDateTime?: Date | string
  "aria-invalid"?: boolean
  "aria-required"?: boolean
  "aria-describedby"?: string
  /** Hidden input name, so the value posts with a plain <form> (yyyy-MM-dd or yyyy-MM-ddTHH:mm:ss) */
  name?: string
  prevLabel?: string
  nextLabel?: string
}

function toDateOnly(value: Date | string | undefined) {
  if (!value) return undefined
  const parsed = typeof value === "string" ? new Date(value) : value
  if (isNaN(parsed.getTime())) return undefined
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
}

function toDateTime(value: Date | string | undefined) {
  if (!value) return undefined
  const parsed = typeof value === "string" ? parseISO(value) : value
  return isValid(parsed) ? parsed : undefined
}

function formatDisplay(iso: string): string {
  if (!iso) return ""
  try {
    const [y, m, d] = iso.split("-")
    if (y && m && d) {
      const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10))
      if (!isNaN(date.getTime())) return format(date, "dd/MM/yyyy")
    }
  } catch {
    return ""
  }
  return ""
}

function parseDisplayInput(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  const parts = trimmed.split(/[/-]/).map((part) => part.trim())
  if (parts.length !== 3) return null

  const [d, m, y] = parts.map((part) => parseInt(part, 10))
  if (isNaN(d) || isNaN(m) || isNaN(y)) return null
  if (d < 1 || d > 31 || m < 1 || m > 12) return null

  const year = y < 100 ? 2000 + y : y
  const date = new Date(year, m - 1, d)
  if (date.getMonth() !== m - 1 || date.getDate() !== d) return null

  return format(date, "yyyy-MM-dd")
}

function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8)

  if (digits.length === 0) return ""

  if (digits.length <= 2) {
    if (digits.length === 1) return digits
    const day = Math.min(31, Math.max(1, parseInt(digits, 10) || 1))
    return String(day).padStart(2, "0")
  }

  if (digits.length <= 4) {
    const day = Math.min(31, Math.max(1, parseInt(digits.slice(0, 2), 10) || 1))
    const monthDigits = digits.slice(2)

    if (digits.length === 3) {
      const monthNum = parseInt(monthDigits, 10)
      if (monthNum >= 2 && monthNum <= 9) {
        return `${String(day).padStart(2, "0")}/${String(monthNum).padStart(2, "0")}`
      }
      return `${String(day).padStart(2, "0")}/${monthDigits}`
    }

    const month = Math.min(12, Math.max(1, parseInt(monthDigits, 10) || 1))
    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}`
  }

  const day = Math.min(31, Math.max(1, parseInt(digits.slice(0, 2), 10) || 1))
  const month = Math.min(12, Math.max(1, parseInt(digits.slice(2, 4), 10) || 1))
  const year = digits.slice(4, 8)

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`
}

export function DateInput({
  value,
  onChange,
  placeholder,
  id,
  minDate,
  maxDate,
  disabled,
  showTime = false,
  showSeconds = false,
  minDateTime,
  maxDateTime,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
  "aria-describedby": ariaDescribedBy,
  name,
  prevLabel = "Prev",
  nextLabel = "Next",
}: DateInputProps) {
  const resolvedPlaceholder = placeholder ?? "dd/mm/yyyy"
  const yearPageSize = 24
  const datePart = showTime ? (value ? value.substring(0, 10) : "") : (value ?? "")

  const minDateOnly = useMemo(() => toDateOnly(minDate), [minDate])
  const maxDateOnly = useMemo(() => toDateOnly(maxDate), [maxDate])
  const minDateTimeValue = useMemo(() => toDateTime(minDateTime), [minDateTime])
  const maxDateTimeValue = useMemo(() => toDateTime(maxDateTime), [maxDateTime])

  const [localInput, setLocalInput] = useState(() => (datePart ? formatDisplay(datePart) : ""))
  const [displayMonth, setDisplayMonth] = useState<Date>(() => {
    if (!datePart) return new Date()
    const [y, m, d] = datePart.split("-")
    return new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10))
  })
  const [showYearPicker, setShowYearPicker] = useState(false)
  const [showMonthPicker, setShowMonthPicker] = useState(false)
  const [yearRangeStart, setYearRangeStart] = useState(() => {
    const baseYear = datePart ? parseInt(datePart.split("-")[0] ?? String(new Date().getFullYear()), 10) : new Date().getFullYear()
    return baseYear - 12
  })
  const timeFormat = showSeconds ? "HH:mm:ss" : "HH:mm"
  const timeDigitLen = showSeconds ? 6 : 4
  const timeSliceEnd = showSeconds ? 19 : 16

  const [timeText, setTimeText] = useState(() => {
    if (!showTime || !value) return ""
    const d = parseISO(value)
    return isValid(d) ? format(d, timeFormat) : value.length >= timeSliceEnd ? value.substring(11, timeSliceEnd) : ""
  })

  useEffect(() => {
    const next = datePart ? formatDisplay(datePart) : ""
    const timeoutId = setTimeout(() => setLocalInput(next), 0)
    return () => clearTimeout(timeoutId)
  }, [datePart])

  useEffect(() => {
    if (!datePart) return
    const [y, m, d] = datePart.split("-")
    if (!y || !m || !d) return
    const nextMonth = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1)
    const timeoutId = setTimeout(() => {
      setDisplayMonth(nextMonth)
      setYearRangeStart(parseInt(y, 10) - 12)
    }, 0)
    return () => clearTimeout(timeoutId)
  }, [datePart])

  useEffect(() => {
    if (!showTime) return
    const t = !value ? "" : (() => {
      const d = parseISO(value)
      return isValid(d) ? format(d, timeFormat) : value.length >= timeSliceEnd ? value.substring(11, timeSliceEnd) : ""
    })()
    const timeoutId = setTimeout(() => setTimeText(t), 0)
    return () => clearTimeout(timeoutId)
  }, [showTime, value, timeFormat, timeSliceEnd])

  const isBlockedDateTime = useCallback((nextValue: string) => {
    const parsed = parseISO(nextValue)
    if (!isValid(parsed)) return true
    if (minDateTimeValue && parsed < minDateTimeValue) return true
    if (maxDateTimeValue && parsed > maxDateTimeValue) return true
    return false
  }, [minDateTimeValue, maxDateTimeValue])

  const emitDateTimeChange = useCallback((date: string, time: string) => {
    if (!date) return
    const normalizedTime = showSeconds
      ? (time.length >= 8 ? time.substring(0, 8) : time.length >= 5 ? `${time.substring(0, 5)}:00` : "00:00:00")
      : (time.length >= 5 ? `${time.substring(0, 5)}:00` : "00:00:00")
    const nextValue = `${date}T${normalizedTime}`
    if (isBlockedDateTime(nextValue)) return
    onChange?.(nextValue)
  }, [isBlockedDateTime, onChange, showSeconds])

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLocalInput(formatDateInput(event.target.value))
  }

  const handleBlur = () => {
    if (!localInput.trim()) {
      onChange?.("")
      return
    }
    const parsed = parseDisplayInput(localInput)
    if (parsed) {
      const parsedDate = toDateOnly(parsed)
      if ((minDateOnly && parsedDate && parsedDate < minDateOnly) || (maxDateOnly && parsedDate && parsedDate > maxDateOnly)) {
        setLocalInput(datePart ? formatDisplay(datePart) : "")
        return
      }
      if (showTime) {
        emitDateTimeChange(parsed, timeText)
      } else {
        onChange?.(parsed)
      }
    } else {
      setLocalInput(datePart ? formatDisplay(datePart) : "")
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur()
    }
  }

  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      const dateOnly = toDateOnly(date)
      if ((minDateOnly && dateOnly && dateOnly < minDateOnly) || (maxDateOnly && dateOnly && dateOnly > maxDateOnly)) {
        return
      }
      const isoDate = format(date, "yyyy-MM-dd")
      if (showTime) {
        emitDateTimeChange(isoDate, timeText)
      } else {
        onChange?.(isoDate)
      }
      setDisplayMonth(date)
      setShowYearPicker(false)
      setShowMonthPicker(false)
    }
  }

  const handleTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").substring(0, timeDigitLen)
    if (digits.length >= 2 && parseInt(digits.substring(0, 2)) > 23) return
    if (digits.length >= 4 && parseInt(digits.substring(2, 4)) > 59) return
    if (showSeconds && digits.length >= 6 && parseInt(digits.substring(4, 6)) > 59) return
    let display = digits.substring(0, 2)
    if (digits.length > 2) display += ":" + digits.substring(2, 4)
    if (showSeconds && digits.length > 4) display += ":" + digits.substring(4, 6)
    setTimeText(display)
    if (digits.length === timeDigitLen) {
      emitDateTimeChange(datePart || format(new Date(), "yyyy-MM-dd"), display)
    }
  }

  const handleTimeBlur = () => {
    const digits = timeText.replace(/\D/g, "")
    if (digits.length === 0) { setTimeText(""); return }
    const hh = digits.substring(0, 2).padStart(2, "0")
    const mm = (digits.substring(2, 4) || "00").padStart(2, "0")
    const ss = (digits.substring(4, 6) || "00").padStart(2, "0")
    const full = showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`
    setTimeText(full)
    const fallbackDate = datePart || format(new Date(), "yyyy-MM-dd")
    const nextValue = `${fallbackDate}T${showSeconds ? full : `${full}:00`}`
    if (isBlockedDateTime(nextValue)) {
      const d = value ? parseISO(value) : undefined
      setTimeText(d && isValid(d) ? format(d, timeFormat) : "")
      return
    }
    emitDateTimeChange(fallbackDate, full)
  }

  const selectedDate = datePart
    ? (() => {
        try {
          const [y, m, d] = datePart.split("-")
          if (y && m && d) {
            return new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10))
          }
        } catch {
          return undefined
        }
        return undefined
      })()
    : undefined

  const yearOptions = useMemo(() => {
    return Array.from({ length: yearPageSize }, (_, index) => yearRangeStart + index)
  }, [yearPageSize, yearRangeStart])

  const handlePreviousMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 1))
  }

  const handleYearSelect = (year: number) => {
    setDisplayMonth(new Date(year, displayMonth.getMonth(), 1))
    setShowYearPicker(false)
  }

  const handlePreviousYearRange = () => {
    setYearRangeStart((current) => current - yearPageSize)
  }

  const handleNextYearRange = () => {
    setYearRangeStart((current) => current + yearPageSize)
  }

  const handleMonthSelect = (monthIndex: number) => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), monthIndex, 1))
    setShowMonthPicker(false)
  }

  const monthOptions = useMemo(
    () => Array.from({ length: 12 }, (_, index) => ({
      value: index,
      label: format(new Date(2026, index, 1), "MMM"),
      fullLabel: format(new Date(2026, index, 1), "MMMM"),
    })),
    []
  )

  const disabledMatchers = useMemo(() => {
    const matchers: Matcher[] = []
    if (minDateOnly) matchers.push({ before: minDateOnly })
    if (maxDateOnly) matchers.push({ after: maxDateOnly })
    return matchers.length ? matchers : undefined
  }, [maxDateOnly, minDateOnly])

  return (
    <div className={cn("flex w-full", showTime && "gap-2")}>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <div className="relative flex flex-1 items-center">
        <Input
          type="text"
          id={id}
          value={localInput}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={resolvedPlaceholder}
          className={cn("h-10 pr-9 text-sm md:text-sm", !localInput && "text-muted-foreground")}
          autoComplete="off"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          aria-describedby={ariaDescribedBy}
        />
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label="Open calendar"
                className="absolute top-0 right-0 flex h-full items-center justify-center rounded-r-md px-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                tabIndex={-1}
                disabled={disabled}
              />
            }
          >
            <CalendarIcon className="h-4 w-4" />
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <div className="bg-background p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  onClick={handlePreviousMonth}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    onClick={() => {
                      setShowMonthPicker((current) => !current)
                      setShowYearPicker(false)
                    }}
                  >
                    {format(displayMonth, "MMMM")}
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                    onClick={() => {
                      setShowYearPicker((current) => !current)
                      setShowMonthPicker(false)
                    }}
                  >
                    {displayMonth.getFullYear()}
                  </button>
                </div>

                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  onClick={handleNextMonth}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {showMonthPicker ? (
                <div className="grid w-63 grid-cols-3 gap-2 pt-1">
                  {monthOptions.map((month) => (
                    <button
                      key={month.value}
                      type="button"
                      className={cn(
                        "rounded-xl border px-2 py-1.5 text-xs transition-colors",
                        month.value === displayMonth.getMonth()
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      )}
                      onClick={() => handleMonthSelect(month.value)}
                    >
                      {month.fullLabel}
                    </button>
                  ))}
                </div>
              ) : showYearPicker ? (
                <div className="w-63 pt-1">
                  <div className="mb-2 flex items-center justify-between">
                    <button
                      type="button"
                      className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      onClick={handlePreviousYearRange}
                    >
                      {prevLabel}
                    </button>
                    <span className="text-xs font-medium text-muted-foreground">
                      {yearOptions[0]} - {yearOptions[yearOptions.length - 1]}
                    </span>
                    <button
                      type="button"
                      className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      onClick={handleNextYearRange}
                    >
                      {nextLabel}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {yearOptions.map((year) => {
                      const isDisabled = (maxDateOnly && year > maxDateOnly.getFullYear()) || (minDateOnly && year < minDateOnly.getFullYear())
                      return (
                        <button
                          key={year}
                          type="button"
                          disabled={!!isDisabled}
                          className={cn(
                            "rounded-xl border px-2 py-1.5 text-xs transition-colors",
                            year === displayMonth.getFullYear()
                              ? "border-primary bg-primary text-primary-foreground"
                              : isDisabled
                              ? "border-border bg-background text-muted-foreground opacity-40 cursor-not-allowed"
                              : "border-border bg-background text-foreground hover:bg-accent"
                          )}
                          onClick={() => handleYearSelect(year)}
                        >
                          {year}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleCalendarSelect}
                  month={displayMonth}
                  onMonthChange={setDisplayMonth}
                  disabled={disabledMatchers}
                  hideNavigation
                  className="bg-transparent p-0 shadow-none"
                  classNames={{
                    month_caption: "hidden",
                    nav: "hidden",
                    weekdays: "mb-2 flex",
                    weekday: "flex-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground",
                    week: "mt-1 flex w-full",
                    day: "relative aspect-square h-8 w-8 p-0 text-center text-xs",
                  }}
                />
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {showTime && (
        <Input
          type="text"
          inputMode="numeric"
          placeholder={showSeconds ? "HH:mm:ss" : "HH:mm"}
          value={timeText}
          onChange={handleTimeChange}
          onBlur={handleTimeBlur}
          disabled={disabled}
          className={cn("h-10 shrink-0 text-sm md:text-sm", showSeconds ? "w-28" : "w-24")}
        />
      )}
    </div>
  )
}
