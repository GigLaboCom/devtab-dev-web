import{p as n}from"./comparePage-qyUiBYBZ.js";import"./client-DbCkUQTf.js";import"./storage-BnPr9gV8.js";import"./copy-B0ztXP6g.js";import"./label-BCU_zgRc.js";import"./index-DPidG-md.js";import"./index-CIDuoZwy.js";import"./select-Dm9HqqKg.js";import"./index-BZ2h25Ik.js";import"./toggle-group-CdCuAlhR.js";import"./expand-NenTpLlD.js";import"./dynamic-import-helper-BheWnx7M.js";import"./text-uErJXKkN.js";import"./format-CQhl9dbx.js";import"./viewerProtocol-BvoYAIU7.js";import"./languageData-BcdulfHS.js";import"./arrow-up-DyqIn2CA.js";const e=`#!/usr/bin/env bash
# Back up a folder into a dated archive.
set -euo pipefail

source_dir="\${1:-$HOME/Documents}"
target_dir="\${2:-$HOME/Backups}"
keep="\${KEEP:-14}"
stamp="$(date +%Y-%m-%d-%H%M)"

log() {
    echo "[backup $(date +%T)] $*" >&2
}

if [[ ! -d "$source_dir" ]]; then
    log "no such folder: $source_dir"
    exit 1
fi

mkdir -p "$target_dir"

# Keep the newest archives only.
ls -1t "$target_dir"/backup-*.tar.gz 2>/dev/null | tail -n +"$keep" | xargs -r rm --

archive="$target_dir/backup-$stamp.tar.gz"
log "archiving $source_dir"
tar -czf "$archive" -C "$(dirname "$source_dir")" "$(basename "$source_dir")"

size="$(du -h "$archive" | cut -f1)"
log "wrote $archive ($size)"
`,t=`#!/usr/bin/env bash
# Back up a folder into a dated archive.
set -euo pipefail

source_dir="\${1:-$HOME/Documents}"
target_dir="\${2:-$HOME/Backups}"
stamp="$(date +%Y-%m-%d)"

log() {
    echo "[backup] $*"
}

mkdir -p "$target_dir"

archive="$target_dir/backup-$stamp.tar.gz"
log "archiving $source_dir"
tar -czf "$archive" -C "$(dirname "$source_dir")" "$(basename "$source_dir")"

# Keep the last seven archives.
ls -1t "$target_dir"/backup-*.tar.gz | tail -n +8 | xargs -r rm --

size="$(du -h "$archive" | cut -f1)"
log "wrote $archive ($size)"
`,s=`#include <stdbool.h>
#include <stddef.h>
#include <string.h>

#define CAPACITY 256

/* A fixed-size ring buffer of bytes. */
typedef struct {
    unsigned char data[CAPACITY];
    size_t head;
    size_t tail;
    size_t count;
} ring_t;

void ring_init(ring_t *r) {
    memset(r, 0, sizeof *r);
}

bool ring_empty(const ring_t *r) {
    return r->count == 0;
}

bool ring_pop(ring_t *r, unsigned char *out) {
    if (r->count == 0) {
        return false;
    }
    *out = r->data[r->tail];
    r->tail = (r->tail + 1) % CAPACITY;
    r->count--;
    return true;
}

bool ring_push(ring_t *r, unsigned char byte) {
    if (r->count == CAPACITY) {
        /* Full: drop the oldest byte to make room. */
        r->tail = (r->tail + 1) % CAPACITY;
        r->count--;
    }
    r->data[r->head] = byte;
    r->head = (r->head + 1) % CAPACITY;
    r->count++;
    return true;
}
`,i=`#include <stdbool.h>
#include <stddef.h>

#define CAPACITY 64

/* A fixed-size ring buffer of bytes. */
typedef struct {
    unsigned char data[CAPACITY];
    size_t head;
    size_t tail;
    size_t count;
} ring_t;

void ring_init(ring_t *r) {
    r->head = 0;
    r->tail = 0;
    r->count = 0;
}

bool ring_push(ring_t *r, unsigned char byte) {
    if (r->count == CAPACITY) {
        return false;
    }
    r->data[r->head] = byte;
    r->head = (r->head + 1) % CAPACITY;
    r->count++;
    return true;
}

bool ring_pop(ring_t *r, unsigned char *out) {
    if (r->count == 0) {
        return false;
    }
    *out = r->data[r->tail];
    r->tail = (r->tail + 1) % CAPACITY;
    r->count--;
    return true;
}

bool ring_empty(const ring_t *r) {
    return r->count == 0;
}
`,r=`#include <algorithm>
#include <map>
#include <string>
#include <vector>

// Scores of players in a tournament.
class Scoreboard {
public:
    std::size_t size() const {
        return scores_.size();
    }

    void record(const std::string& player, int points) {
        scores_[player] += points;
    }

    int score(const std::string& player) const {
        auto it = scores_.find(player);
        return it == scores_.end() ? 0 : it->second;
    }

    std::vector<std::string> ranking() const {
        std::vector<std::string> names;
        for (const auto& [name, points] : scores_) {
            names.push_back(name);
        }
        std::sort(names.begin(), names.end(), [this](const auto& a, const auto& b) {
            return score(a) > score(b);
        });
        return names;
    }

private:
    std::map<std::string, int> scores_;
};
`,o=`#include <map>
#include <string>
#include <vector>

// Scores of players in a tournament.
class Scoreboard {
public:
    void record(const std::string& player, int points) {
        scores_[player] += points;
    }

    int score(const std::string& player) const {
        auto it = scores_.find(player);
        return it == scores_.end() ? 0 : it->second;
    }

    std::vector<std::string> players() const {
        std::vector<std::string> names;
        for (const auto& entry : scores_) {
            names.push_back(entry.first);
        }
        return names;
    }

    void reset() {
        scores_.clear();
    }

    std::size_t size() const {
        return scores_.size();
    }

private:
    std::map<std::string, int> scores_;
};
`,a=`using System;
using System.Collections.Generic;
using System.Linq;

namespace Booking
{
    // Rooms booked for a day.
    public class Calendar
    {
        private readonly Dictionary<(string Room, DateOnly Day), string> bookings = new();

        public int Count => bookings.Count;

        public bool Book(string room, DateOnly day, string guest)
        {
            if (bookings.ContainsKey((room, day)))
            {
                return false;
            }
            bookings[(room, day)] = guest;
            return true;
        }

        public void Cancel(string room, DateOnly day)
        {
            bookings.Remove((room, day));
        }

        public bool IsFree(string room, DateOnly day) => !bookings.ContainsKey((room, day));

        public IEnumerable<string> Guests(DateOnly day) =>
            bookings.Where(b => b.Key.Day == day).Select(b => b.Value);
    }
}
`,l=`using System;
using System.Collections.Generic;

namespace Booking
{
    // Rooms booked for a day.
    public class Calendar
    {
        private readonly Dictionary<string, DateTime> bookings = new();

        public bool Book(string room, DateTime day)
        {
            if (bookings.ContainsKey(room))
            {
                return false;
            }
            bookings[room] = day;
            return true;
        }

        public void Cancel(string room)
        {
            bookings.Remove(room);
        }

        public bool IsFree(string room) => !bookings.ContainsKey(room);

        public int Count => bookings.Count;

        public IEnumerable<string> Rooms() => bookings.Keys;
    }
}
`,u=`/* Styles of the garden club pages. */
:root {
  --green: #2f7d4a;
  --paper: #fbfaf5;
  --ink: #1f2420;
  --muted: #6b6f6a;
}

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 17px/1.6 Georgia, serif;
}

nav a {
  margin-left: 16px;
  color: var(--green);
  text-decoration: none;
}

nav a:hover,
nav a:focus-visible {
  text-decoration: underline;
}

header {
  display: flex;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 2px solid var(--green);
}

section {
  max-width: 640px;
  margin: 32px auto;
}

footer {
  padding: 24px;
  color: var(--muted);
  text-align: center;
}
`,c=`/* Styles of the garden club pages. */
:root {
  --green: #2f7d4a;
  --paper: #fbfaf5;
  --ink: #1f2420;
}

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 16px/1.5 Georgia, serif;
}

header {
  display: flex;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 2px solid var(--green);
}

nav a {
  margin-left: 16px;
  color: var(--green);
  text-decoration: none;
}

section {
  max-width: 640px;
  margin: 32px auto;
}

footer {
  padding: 24px;
  color: #777;
  text-align: center;
}
`,m=`package queue

import (
	"errors"
	"sync"
)

// ErrEmpty is returned when there is nothing to take.
var ErrEmpty = errors.New("queue is empty")

// ErrFull is returned when the queue holds its limit.
var ErrFull = errors.New("queue is full")

// Queue is a first-in first-out list of jobs.
type Queue struct {
	mu    sync.Mutex
	jobs  []string
	limit int
}

// Len reports how many jobs wait.
func (q *Queue) Len() int {
	q.mu.Lock()
	defer q.mu.Unlock()
	return len(q.jobs)
}

// Push adds a job at the end, unless the queue is full.
func (q *Queue) Push(job string) error {
	q.mu.Lock()
	defer q.mu.Unlock()
	if q.limit > 0 && len(q.jobs) >= q.limit {
		return ErrFull
	}
	q.jobs = append(q.jobs, job)
	return nil
}

// Pop takes the first job.
func (q *Queue) Pop() (string, error) {
	q.mu.Lock()
	defer q.mu.Unlock()
	if len(q.jobs) == 0 {
		return "", ErrEmpty
	}
	job := q.jobs[0]
	q.jobs = q.jobs[1:]
	return job, nil
}
`,d=`package queue

import (
	"errors"
	"sync"
)

// ErrEmpty is returned when there is nothing to take.
var ErrEmpty = errors.New("queue is empty")

// Queue is a first-in first-out list of jobs.
type Queue struct {
	mu   sync.Mutex
	jobs []string
}

// Push adds a job at the end.
func (q *Queue) Push(job string) {
	q.mu.Lock()
	defer q.mu.Unlock()
	q.jobs = append(q.jobs, job)
}

// Pop takes the first job.
func (q *Queue) Pop() (string, error) {
	q.mu.Lock()
	defer q.mu.Unlock()
	if len(q.jobs) == 0 {
		return "", ErrEmpty
	}
	job := q.jobs[0]
	q.jobs = q.jobs[1:]
	return job, nil
}

// Len reports how many jobs wait.
func (q *Queue) Len() int {
	q.mu.Lock()
	defer q.mu.Unlock()
	return len(q.jobs)
}
`,p=`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Garden club</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header>
      <h1>Garden club</h1>
      <nav aria-label="Main">
        <a href="index.html">Home</a>
        <a href="events.html">Events</a>
        <a href="join.html">Join</a>
      </nav>
    </header>
    <main>
      <section id="news">
        <h2>News</h2>
        <ul>
          <li>Seed swap in March.</li>
          <li>Compost workshop in April.</li>
        </ul>
      </section>
      <section id="next">
        <h2>Next meeting</h2>
        <p>Saturday at 9:30, in the greenhouse.</p>
        <a class="button" href="join.html">Come along</a>
      </section>
    </main>
    <footer>
      <p>Garden club, since 1998.</p>
    </footer>
  </body>
</html>
`,f=`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Garden club</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header>
      <h1>Garden club</h1>
      <nav>
        <a href="index.html">Home</a>
        <a href="events.html">Events</a>
        <a href="join.html">Join</a>
      </nav>
    </header>
    <main>
      <section id="next">
        <h2>Next meeting</h2>
        <p>Saturday at 10:00, in the greenhouse.</p>
      </section>
      <section id="news">
        <h2>News</h2>
        <ul>
          <li>Seed swap in March.</li>
          <li>New tools in the shed.</li>
        </ul>
      </section>
    </main>
    <footer>
      <p>Garden club, since 1998.</p>
    </footer>
  </body>
</html>
`,b=`package library;

import java.util.LinkedHashSet;
import java.util.Set;

/** Books lent from a small library. */
public class Loans {
    private final Set<String> lent = new LinkedHashSet<>();
    private final int limit;

    public Loans(int limit) {
        if (limit <= 0) {
            throw new IllegalArgumentException("limit must be positive");
        }
        this.limit = limit;
    }

    public int count() {
        return lent.size();
    }

    public boolean lend(String isbn) {
        if (lent.size() >= limit || lent.contains(isbn)) {
            return false;
        }
        return lent.add(isbn);
    }

    public void giveBack(String isbn) {
        lent.remove(isbn);
    }

    public String summary() {
        return String.format("Lent: %d of %d", lent.size(), limit);
    }
}
`,g=`package library;

import java.util.ArrayList;
import java.util.List;

/** Books lent from a small library. */
public class Loans {
    private final List<String> lent = new ArrayList<>();
    private final int limit;

    public Loans(int limit) {
        this.limit = limit;
    }

    public boolean lend(String isbn) {
        if (lent.size() >= limit) {
            return false;
        }
        lent.add(isbn);
        return true;
    }

    public void giveBack(String isbn) {
        lent.remove(isbn);
    }

    public int count() {
        return lent.size();
    }

    public boolean isLent(String isbn) {
        return lent.contains(isbn);
    }

    public String summary() {
        return "Lent: " + lent.size() + " of " + limit;
    }
}
`,h=`// Helpers for prices in a shopping cart.
const TAX_RATE = 0.2;
const CURRENCY = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function format(amount) {
  return CURRENCY.format(amount);
}

export function discount(amount, code) {
  if (code === 'WELCOME') return amount * 0.15;
  if (code === 'BULK' && amount > 500) return 50;
  if (code === 'STAFF') return amount * 0.3;
  return 0;
}

export function tax(amount) {
  return amount * TAX_RATE;
}

export function total(lines, code) {
  const sum = subtotal(lines);
  const net = Math.max(0, sum - discount(sum, code));
  return format(net + tax(net));
}
`,_=`// Helpers for prices in a shopping cart.
const TAX_RATE = 0.2;

export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function discount(amount, code) {
  if (code === 'WELCOME') return amount * 0.1;
  if (code === 'BULK' && amount > 500) return 50;
  return 0;
}

export function tax(amount) {
  return amount * TAX_RATE;
}

export function format(amount) {
  return amount.toFixed(2) + ' EUR';
}

export function total(lines, code) {
  const sum = subtotal(lines);
  const net = sum - discount(sum, code);
  return format(net + tax(net));
}

export function isEmpty(lines) {
  return lines.length === 0;
}
`,v=`{
  "name": "orders-service",
  "version": "1.5.0",
  "port": 8080,
  "logging": {
    "level": "info",
    "format": "json"
  },
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "orders",
    "pool": 20,
    "statementTimeoutMs": 15000
  },
  "cache": {
    "enabled": true,
    "ttlSeconds": 300
  },
  "features": {
    "giftWrap": true,
    "splitShipments": true
  },
  "retries": 3,
  "timeouts": {
    "connectMs": 2000,
    "readMs": 5000
  }
}
`,y=`{
  "name": "orders-service",
  "version": "1.4.2",
  "port": 8080,
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "orders",
    "pool": 10
  },
  "cache": {
    "enabled": true,
    "ttlSeconds": 300
  },
  "features": {
    "giftWrap": false,
    "splitShipments": true,
    "legacyCheckout": true
  },
  "logging": {
    "level": "info",
    "format": "text"
  },
  "retries": 3,
  "timeouts": {
    "connectMs": 2000,
    "readMs": 5000
  }
}
`,x=`package fitness

import java.time.LocalDate

data class Workout(val name: String, val minutes: Int, val calories: Int, val day: LocalDate)

class Journal {
    private val workouts = mutableListOf<Workout>()

    fun log(workout: Workout) {
        require(workout.minutes > 0) { "a workout takes some time" }
        workouts += workout
    }

    fun longest(): Workout? = workouts.maxByOrNull { it.minutes }

    fun totalMinutes(): Int = workouts.sumOf { it.minutes }

    fun thisWeek(today: LocalDate): List<Workout> =
        workouts.filter { it.day.isAfter(today.minusDays(7)) }
}

fun main() {
    val journal = Journal()
    val today = LocalDate.now()
    journal.log(Workout("run", 30, 300, today))
    journal.log(Workout("swim", 45, 400, today))
    println("Total: \${journal.totalMinutes()} min")
    println("Longest: \${journal.longest()?.name}")
}
`,E=`package fitness

data class Workout(val name: String, val minutes: Int, val calories: Int)

class Journal {
    private val workouts = mutableListOf<Workout>()

    fun log(workout: Workout) {
        workouts += workout
    }

    fun totalMinutes(): Int = workouts.sumOf { it.minutes }

    fun longest(): Workout? = workouts.maxByOrNull { it.minutes }

    fun byName(name: String): List<Workout> =
        workouts.filter { it.name == name }

    fun clear() {
        workouts.clear()
    }
}

fun main() {
    val journal = Journal()
    journal.log(Workout("run", 30, 300))
    journal.log(Workout("swim", 45, 400))
    println("Total: \${journal.totalMinutes()} min")
    println("Longest: \${journal.longest()?.name}")
}
`,w=`# tally

Count words, lines and characters in text files and in standard input.

## Usage

\`\`\`sh
tally notes.txt
tally --lines *.md
cat draft.txt | tally --words
\`\`\`

| Flag | What it counts |
| --- | --- |
| \`--lines\` | lines |
| \`--words\` | words |
| \`--bytes\` | bytes |
| \`--chars\` | characters |

## Install

Download the archive for your system and put \`tally\` on your \`PATH\`.

## Options

- \`--total\` prints one sum for all files.
- \`--json\` prints the counts as JSON.

## Exit codes

\`0\` when every file was read, \`1\` when one was missing.

## Licence

MIT, see \`LICENSE\`.
`,k=`# tally

Count words, lines and characters in text files.

## Install

Download the archive for your system and put \`tally\` on your \`PATH\`.

## Usage

\`\`\`sh
tally notes.txt
tally --lines *.md
\`\`\`

| Flag | What it counts |
| --- | --- |
| \`--lines\` | lines |
| \`--words\` | words |
| \`--chars\` | characters |

## Options

- \`--total\` prints one sum for all files.
- \`--quiet\` hides the file names.

## Exit codes

\`0\` when every file was read, \`1\` when one was missing.

## Licence

MIT, see \`LICENSE\`.
`,T=`<?php

declare(strict_types=1);

// A simple counter of page visits.
final class VisitCounter
{
    /** @var array<string, int> */
    private array $visits = [];

    public function top(int $n): array
    {
        $sorted = $this->visits;
        arsort($sorted);
        return array_slice($sorted, 0, $n, true);
    }

    public function hit(string $page, int $times = 1): void
    {
        $this->visits[$page] = ($this->visits[$page] ?? 0) + $times;
    }

    public function count(string $page): int
    {
        return $this->visits[$page] ?? 0;
    }

    public function total(): int
    {
        return array_sum($this->visits);
    }
}

$counter = new VisitCounter();
$counter->hit('/home');
echo $counter->count('/home'), PHP_EOL;
`,S=`<?php

declare(strict_types=1);

// A simple counter of page visits.
final class VisitCounter
{
    private array $visits = [];

    public function hit(string $page): void
    {
        $this->visits[$page] = ($this->visits[$page] ?? 0) + 1;
    }

    public function count(string $page): int
    {
        return $this->visits[$page] ?? 0;
    }

    public function reset(): void
    {
        $this->visits = [];
    }

    public function top(int $n): array
    {
        arsort($this->visits);
        return array_slice($this->visits, 0, $n, true);
    }
}

$counter = new VisitCounter();
$counter->hit('/home');
echo $counter->count('/home'), PHP_EOL;
`,A=`"""Summaries of daily temperature readings."""
import csv
from statistics import mean, median


def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return [row for row in csv.DictReader(f)]


def by_city(rows):
    cities = {}
    for row in rows:
        if not row["celsius"]:
            continue
        cities.setdefault(row["city"], []).append(float(row["celsius"]))
    return cities


def report(cities):
    for name, values in sorted(cities.items()):
        print(f"{name}: avg {mean(values):.1f} C, median {median(values):.1f} C over {len(values)} days")


def warmest(cities):
    return max(cities, key=lambda name: mean(cities[name]))


if __name__ == "__main__":
    rows = load("readings.csv")
    cities = by_city(rows)
    report(cities)
    print("warmest:", warmest(cities))
`,L=`"""Summaries of daily temperature readings."""
import csv
from statistics import mean


def load(path):
    with open(path, newline="") as f:
        return [row for row in csv.DictReader(f)]


def by_city(rows):
    cities = {}
    for row in rows:
        cities.setdefault(row["city"], []).append(float(row["celsius"]))
    return cities


def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32


def warmest(cities):
    return max(cities, key=lambda name: mean(cities[name]))


def report(cities):
    for name, values in sorted(cities.items()):
        print(f"{name}: avg {mean(values):.1f} C over {len(values)} days")


if __name__ == "__main__":
    rows = load("readings.csv")
    cities = by_city(rows)
    report(cities)
    print("warmest:", warmest(cities))
`,$=`# A playlist of songs with durations in seconds.
class Playlist
  include Enumerable

  attr_reader :name, :songs

  def initialize(name)
    @name = name
    @songs = []
  end

  def each(&block)
    @songs.each(&block)
  end

  def add(title, seconds)
    raise ArgumentError, "a song lasts" unless seconds.positive?

    @songs << { title: title, seconds: seconds }
  end

  def duration
    @songs.sum { |song| song[:seconds] }
  end

  def to_s
    "#{name}: #{songs.size} songs, #{duration / 60} min"
  end
end

list = Playlist.new("Morning")
list.add("Sunrise", 210)
puts list
`,C=`# A playlist of songs with durations in seconds.
class Playlist
  attr_reader :name, :songs

  def initialize(name)
    @name = name
    @songs = []
  end

  def add(title, seconds)
    @songs << { title: title, seconds: seconds }
  end

  def remove(title)
    @songs.reject! { |song| song[:title] == title }
  end

  def duration
    @songs.sum { |song| song[:seconds] }
  end

  def shuffle
    @songs.shuffle
  end

  def to_s
    "#{name}: #{songs.size} songs"
  end
end

list = Playlist.new("Morning")
list.add("Sunrise", 210)
puts list
`,j=`use std::collections::BTreeMap;

/// A shelf in a small storeroom.
pub struct Shelf {
    pub id: u32,
    pub items: BTreeMap<String, u32>,
}

#[derive(Debug, PartialEq)]
pub enum TakeError {
    Missing,
    NotEnough { have: u32 },
}

impl Shelf {
    pub fn new(id: u32) -> Self {
        Self { id, items: BTreeMap::new() }
    }

    pub fn total(&self) -> u32 {
        self.items.values().sum()
    }

    pub fn add(&mut self, name: &str, count: u32) {
        *self.items.entry(name.to_string()).or_insert(0) += count;
    }

    pub fn take(&mut self, name: &str, count: u32) -> Result<u32, TakeError> {
        let have = self.items.get_mut(name).ok_or(TakeError::Missing)?;
        if *have < count {
            return Err(TakeError::NotEnough { have: *have });
        }
        *have -= count;
        Ok(*have)
    }
}

fn main() {
    let mut shelf = Shelf::new(7);
    shelf.add("bolts", 40);
    shelf.add("nuts", 25);
    let left = shelf.take("bolts", 12);
    println!("shelf {} holds {} ({left:?} bolts left)", shelf.id, shelf.total());
}
`,R=`use std::collections::HashMap;

/// A shelf in a small storeroom.
pub struct Shelf {
    pub id: u32,
    pub items: HashMap<String, u32>,
}

impl Shelf {
    pub fn new(id: u32) -> Self {
        Self { id, items: HashMap::new() }
    }

    pub fn add(&mut self, name: &str, count: u32) {
        *self.items.entry(name.to_string()).or_insert(0) += count;
    }

    pub fn take(&mut self, name: &str, count: u32) -> bool {
        match self.items.get_mut(name) {
            Some(have) if *have >= count => {
                *have -= count;
                true
            }
            _ => false,
        }
    }

    pub fn total(&self) -> u32 {
        self.items.values().sum()
    }

    pub fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
}

fn main() {
    let mut shelf = Shelf::new(7);
    shelf.add("bolts", 40);
    shelf.add("nuts", 25);
    println!("shelf {} holds {}", shelf.id, shelf.total());
}
`,N=`-- Members and their orders.
CREATE TABLE members (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL UNIQUE,
    joined_on  DATE NOT NULL
);

CREATE TABLE orders (
    id         INTEGER PRIMARY KEY,
    member_id  INTEGER NOT NULL REFERENCES members (id),
    total      NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    status     TEXT NOT NULL DEFAULT 'open',
    placed_at  TIMESTAMP NOT NULL
);

-- Members who never ordered.
SELECT name FROM members AS m
WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.member_id = m.id);

CREATE INDEX orders_by_member ON orders (member_id, placed_at);

-- Members who ordered this year, with their spending.
SELECT m.name,
       COUNT(o.id)  AS orders,
       SUM(o.total) AS spent
FROM members AS m
JOIN orders AS o ON o.member_id = m.id
WHERE o.placed_at >= DATE '2026-01-01'
  AND o.status <> 'cancelled'
GROUP BY m.name
ORDER BY spent DESC;
`,I=`-- Members and their orders.
CREATE TABLE members (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    joined_on  DATE NOT NULL
);

CREATE TABLE orders (
    id         INTEGER PRIMARY KEY,
    member_id  INTEGER NOT NULL REFERENCES members (id),
    total      NUMERIC(10, 2) NOT NULL,
    placed_at  TIMESTAMP NOT NULL
);

CREATE INDEX orders_by_member ON orders (member_id);

-- Members who ordered this year, with their spending.
SELECT m.name,
       COUNT(o.id)  AS orders,
       SUM(o.total) AS spent
FROM members AS m
JOIN orders AS o ON o.member_id = m.id
WHERE o.placed_at >= DATE '2026-01-01'
GROUP BY m.name
ORDER BY spent DESC;

-- Members who never ordered.
SELECT name FROM members
WHERE id NOT IN (SELECT member_id FROM orders);
`,O=`import Foundation

/// A recipe with ingredients scaled by servings.
struct Recipe: Codable {
    let name: String
    var servings: Int
    var ingredients: [String: Double]
    var minutes: Int = 30

    func describe() -> String {
        "\\(name) for \\(servings), \\(minutes) min"
    }

    func scaled(to people: Int) -> Recipe {
        precondition(people > 0, "a recipe serves someone")
        let factor = Double(people) / Double(servings)
        var copy = self
        copy.servings = people
        copy.ingredients = ingredients.mapValues { ($0 * factor * 10).rounded() / 10 }
        return copy
    }
}

let soup = Recipe(name: "Soup", servings: 2, ingredients: ["carrot": 2, "onion": 1])
print(soup.scaled(to: 4).describe())
`,M=`import Foundation

/// A recipe with ingredients scaled by servings.
struct Recipe {
    let name: String
    var servings: Int
    var ingredients: [String: Double]

    func scaled(to people: Int) -> Recipe {
        let factor = Double(people) / Double(servings)
        var copy = self
        copy.servings = people
        copy.ingredients = ingredients.mapValues { $0 * factor }
        return copy
    }

    var isVegetarian: Bool {
        !ingredients.keys.contains("meat")
    }

    func describe() -> String {
        "\\(name) for \\(servings)"
    }
}

let soup = Recipe(name: "Soup", servings: 2, ingredients: ["carrot": 2, "onion": 1])
print(soup.scaled(to: 4).describe())
`,q=`Release notes, version 2.4

Highlights
- Exported reports keep their column widths and their sort order.
- Faster start-up on large projects.
- The search panel remembers the last query.

Fixes
- A crash when a folder name ended with a space.
- Tooltips no longer stay open after the window loses focus.
- The progress bar showed 99 % for finished tasks.
- Undo after a paste could restore the wrong selection.

Known issues
- Printing a report with more than 5 000 rows is slow.

Removed
- The old export format (.rpt). Open such files in 2.3 and save them again.

Upgrading
Install the new version over the old one. Settings are kept.
Back up your templates first if you edited them by hand.
Version 2.4 reads projects saved by any 2.x version.

Thanks to everyone who reported problems on the forum.
`,P=`Release notes, version 2.3

Highlights
- Faster start-up on large projects.
- The search panel remembers the last query.
- Exported reports keep their column widths.

Fixes
- A crash when a folder name ended with a space.
- Tooltips no longer stay open after the window loses focus.
- The progress bar showed 99 % for finished tasks.

Known issues
- Printing a report with more than 500 rows is slow.
- The dark theme uses the wrong colour for links in tables.

Upgrading
Install the new version over the old one. Settings are kept.
Back up your templates first if you edited them by hand.
Version 2.3 reads projects saved by any 2.x version.

Thanks to everyone who reported problems on the forum.
`,D=`# Settings of the photo organiser.
[library]
path = "~/Pictures/Library"
import_mode = "move"
skip_duplicates = true
watch_folders = ["~/Downloads", "~/Desktop"]

[export]
default_folder = "~/Pictures/Export"
keep_metadata = false
max_width = 2048

[thumbnails]
size = 256
quality = 85
format = "webp"

[[albums]]
name = "Holidays"
filter = "tag:holiday"

[[albums]]
name = "Family"
filter = "tag:family"

[[albums]]
name = "Starred"
filter = "rating>=4"
`,U=`# Settings of the photo organiser.
[library]
path = "~/Pictures/Library"
import_mode = "copy"
skip_duplicates = true

[thumbnails]
size = 256
quality = 80
format = "jpeg"

[export]
default_folder = "~/Pictures/Export"
keep_metadata = true
max_width = 2048

[sync]
enabled = false
interval_minutes = 30

[[albums]]
name = "Holidays"
filter = "tag:holiday"

[[albums]]
name = "Family"
filter = "tag:family"
`,z=`import { useState } from 'react';

interface Item {
  id: number;
  title: string;
  done: boolean;
}

export function TodoList({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);
  const left = items.filter(item => !item.done).length;

  const remove = (id: number) => setItems(items.filter(item => item.id !== id));

  const toggle = (id: number) =>
    setItems(items.map(item => (item.id === id ? { ...item, done: !item.done } : item)));

  return (
    <section className="todo" aria-labelledby="todo-title">
      <h2 id="todo-title">To do</h2>
      <p>{left === 0 ? 'All done' : \`\${left} left\`}</p>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} />
              {item.title}
            </label>
            <button aria-label={\`Remove \${item.title}\`} onClick={() => remove(item.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`,B=`import { useState } from 'react';

interface Item {
  id: number;
  title: string;
  done: boolean;
}

export function TodoList({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);

  const toggle = (id: number) =>
    setItems(items.map(item => (item.id === id ? { ...item, done: !item.done } : item)));

  const remove = (id: number) => setItems(items.filter(item => item.id !== id));

  return (
    <section className="todo">
      <h2>To do</h2>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} />
              {item.title}
            </label>
            <button onClick={() => remove(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <p>{items.filter(item => !item.done).length} left</p>
    </section>
  );
}
`,H=`// A small store of events with listeners.
export interface Event {
  id: string;
  kind: 'created' | 'updated' | 'deleted' | 'restored';
  at: number;
}

type Listener = (event: Event) => void;

export class EventLog {
  private events: Event[] = [];
  private listeners = new Set<Listener>();

  constructor(private readonly limit = 1000) {}

  get size(): number {
    return this.events.length;
  }

  add(event: Event): void {
    this.events.push(event);
    if (this.events.length > this.limit) this.events.shift();
    for (const listener of this.listeners) listener(event);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  since(time: number): Event[] {
    return this.events.filter(e => e.at > time);
  }
}
`,F=`// A small store of events with listeners.
export interface Event {
  id: string;
  kind: 'created' | 'updated' | 'deleted';
  at: number;
}

type Listener = (event: Event) => void;

export class EventLog {
  private events: Event[] = [];
  private listeners: Listener[] = [];

  add(event: Event): void {
    this.events.push(event);
    for (const listener of this.listeners) listener(event);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  since(time: number): Event[] {
    return this.events.filter(e => e.at > time);
  }

  clear(): void {
    this.events = [];
  }

  get size(): number {
    return this.events.length;
  }
}
`,W=`# Services of the local development setup.
version: 2

services:
  db:
    image: local/postgres:16
    volumes:
      - db-data:/var/lib/postgresql/data

  web:
    image: local/web:1.9
    ports:
      - "3000:3000"
    environment:
      LOG_LEVEL: debug
      API_BASE: /api
    depends_on:
      - api

  api:
    image: local/api:2.1
    ports:
      - "4000:4000"
    environment:
      DATABASE_HOST: db
      DATABASE_POOL: 10
      CACHE_HOST: cache
    depends_on:
      - db
      - cache

  cache:
    image: local/cache:7

volumes:
  db-data: {}
`,Y=`# Services of the local development setup.
version: 2

services:
  web:
    image: local/web:1.8
    ports:
      - "3000:3000"
    environment:
      LOG_LEVEL: debug
      API_BASE: /api
    depends_on:
      - api

  api:
    image: local/api:2.1
    ports:
      - "4000:4000"
    environment:
      DATABASE_HOST: db
      DATABASE_POOL: 5
    depends_on:
      - db

  worker:
    image: local/api:2.1
    command: ["run", "jobs"]

  db:
    image: local/postgres:16
    volumes:
      - db-data:/var/lib/postgresql/data

volumes:
  db-data: {}
`,G=Object.assign({"./examples/bash/after.sh.txt":e,"./examples/bash/before.sh.txt":t,"./examples/c/after.c.txt":s,"./examples/c/before.c.txt":i,"./examples/cpp/after.cpp.txt":r,"./examples/cpp/before.cpp.txt":o,"./examples/csharp/after.cs.txt":a,"./examples/csharp/before.cs.txt":l,"./examples/css/after.css.txt":u,"./examples/css/before.css.txt":c,"./examples/go/after.go.txt":m,"./examples/go/before.go.txt":d,"./examples/html/after.html.txt":p,"./examples/html/before.html.txt":f,"./examples/java/after.java.txt":b,"./examples/java/before.java.txt":g,"./examples/javascript/after.js.txt":h,"./examples/javascript/before.js.txt":_,"./examples/json/after.json.txt":v,"./examples/json/before.json.txt":y,"./examples/kotlin/after.kt.txt":x,"./examples/kotlin/before.kt.txt":E,"./examples/markdown/after.md.txt":w,"./examples/markdown/before.md.txt":k,"./examples/php/after.php.txt":T,"./examples/php/before.php.txt":S,"./examples/python/after.py.txt":A,"./examples/python/before.py.txt":L,"./examples/ruby/after.rb.txt":$,"./examples/ruby/before.rb.txt":C,"./examples/rust/after.rs.txt":j,"./examples/rust/before.rs.txt":R,"./examples/sql/after.sql.txt":N,"./examples/sql/before.sql.txt":I,"./examples/swift/after.swift.txt":O,"./examples/swift/before.swift.txt":M,"./examples/text/after.txt.txt":q,"./examples/text/before.txt.txt":P,"./examples/toml/after.toml.txt":D,"./examples/toml/before.toml.txt":U,"./examples/tsx/after.tsx.txt":z,"./examples/tsx/before.tsx.txt":B,"./examples/typescript/after.ts.txt":H,"./examples/typescript/before.ts.txt":F,"./examples/yaml/after.yaml.txt":W,"./examples/yaml/before.yaml.txt":Y}),dn=n(G);export{dn as EXAMPLES};
