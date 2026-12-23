#!/usr/bin/env python3
"""Generate SmarterLCD.ttf — an authentic 90s two-tone LCD pixel font.

Pure Python TrueType (.ttf) generator with zero external dependencies.
Covers printable ASCII (0x20-0x7E) plus common UI symbols (deg, arrows,
currency, check, multiply, divide, minus, bullet, star, block icons).
"""
import base64
import os
import struct
import time

# 5x7 pixel bitmap glyphs ('.' = off, '#' = on)
# Designed for crisp legibility matching classic Nokia/Palm/Casio LCD screens.
GLYPHS_5X7 = {
    ' ': [
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '!': [
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        ".....",
        "..#..",
    ],
    '"': [
        ".#.#.",
        ".#.#.",
        ".#.#.",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '#': [
        ".#.#.",
        ".#.#.",
        "#####",
        ".#.#.",
        "#####",
        ".#.#.",
        ".#.#.",
    ],
    '$': [
        "..#..",
        ".####",
        "#.#..",
        ".###.",
        "..#.#",
        "####.",
        "..#..",
    ],
    '%': [
        "##..#",
        "##.#.",
        "..#..",
        ".#...",
        "#.##.",
        "#..##",
        ".....",
    ],
    '&': [
        ".##..",
        "#..#.",
        "#.#..",
        ".#...",
        "#.#.#",
        "#..#.",
        ".##.#",
    ],
    "'": [
        "..#..",
        "..#..",
        ".#...",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '(': [
        "...#.",
        "..#..",
        ".#...",
        ".#...",
        ".#...",
        "..#..",
        "...#.",
    ],
    ')': [
        ".#...",
        "..#..",
        "...#.",
        "...#.",
        "...#.",
        "..#..",
        ".#...",
    ],
    '*': [
        ".....",
        "#.#.#",
        ".###.",
        "#####",
        ".###.",
        "#.#.#",
        ".....",
    ],
    '+': [
        ".....",
        "..#..",
        "..#..",
        "#####",
        "..#..",
        "..#..",
        ".....",
    ],
    ',': [
        ".....",
        ".....",
        ".....",
        ".....",
        "..#..",
        "..#..",
        ".#...",
    ],
    '-': [
        ".....",
        ".....",
        ".....",
        "#####",
        ".....",
        ".....",
        ".....",
    ],
    '.': [
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        "##...",
        "##...",
    ],
    '/': [
        "....#",
        "...#.",
        "...#.",
        "..#..",
        ".#...",
        ".#...",
        "#....",
    ],
    '0': [
        ".###.",
        "#...#",
        "#..##",
        "#.#.#",
        "##..#",
        "#...#",
        ".###.",
    ],
    '1': [
        "..#..",
        ".##..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        ".###.",
    ],
    '2': [
        ".###.",
        "#...#",
        "....#",
        "..##.",
        ".#...",
        "#....",
        "#####",
    ],
    '3': [
        ".###.",
        "#...#",
        "....#",
        "..##.",
        "....#",
        "#...#",
        ".###.",
    ],
    '4': [
        "...#.",
        "..##.",
        ".#.#.",
        "#..#.",
        "#####",
        "...#.",
        "...#.",
    ],
    '5': [
        "#####",
        "#....",
        "####.",
        "....#",
        "....#",
        "#...#",
        ".###.",
    ],
    '6': [
        "..##.",
        ".#...",
        "#....",
        "####.",
        "#...#",
        "#...#",
        ".###.",
    ],
    '7': [
        "#####",
        "....#",
        "...#.",
        "..#..",
        ".#...",
        ".#...",
        ".#...",
    ],
    '8': [
        ".###.",
        "#...#",
        "#...#",
        ".###.",
        "#...#",
        "#...#",
        ".###.",
    ],
    '9': [
        ".###.",
        "#...#",
        "#...#",
        ".####",
        "....#",
        "...#.",
        ".##..",
    ],
    ':': [
        ".....",
        "..#..",
        "..#..",
        ".....",
        "..#..",
        "..#..",
        ".....",
    ],
    ';': [
        ".....",
        "..#..",
        "..#..",
        ".....",
        "..#..",
        "..#..",
        ".#...",
    ],
    '<': [
        "...#.",
        "..#..",
        ".#...",
        "#....",
        ".#...",
        "..#..",
        "...#.",
    ],
    '=': [
        ".....",
        ".....",
        "#####",
        ".....",
        "#####",
        ".....",
        ".....",
    ],
    '>': [
        ".#...",
        "..#..",
        "...#.",
        "....#",
        "...#.",
        "..#..",
        ".#...",
    ],
    '?': [
        ".###.",
        "#...#",
        "....#",
        "..##.",
        "..#..",
        ".....",
        "..#..",
    ],
    '@': [
        ".###.",
        "#...#",
        "#.##.",
        "#.#.#",
        "#.###",
        "#....",
        ".####",
    ],
    'A': [
        ".###.",
        "#...#",
        "#...#",
        "#####",
        "#...#",
        "#...#",
        "#...#",
    ],
    'B': [
        "####.",
        "#...#",
        "#...#",
        "####.",
        "#...#",
        "#...#",
        "####.",
    ],
    'C': [
        ".####",
        "#....",
        "#....",
        "#....",
        "#....",
        "#....",
        ".####",
    ],
    'D': [
        "####.",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "####.",
    ],
    'E': [
        "#####",
        "#....",
        "#....",
        "####.",
        "#....",
        "#....",
        "#####",
    ],
    'F': [
        "#####",
        "#....",
        "#....",
        "####.",
        "#....",
        "#....",
        "#....",
    ],
    'G': [
        ".####",
        "#....",
        "#....",
        "#..##",
        "#...#",
        "#...#",
        ".####",
    ],
    'H': [
        "#...#",
        "#...#",
        "#...#",
        "#####",
        "#...#",
        "#...#",
        "#...#",
    ],
    'I': [
        ".###.",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        ".###.",
    ],
    'J': [
        "..###",
        "...#.",
        "...#.",
        "...#.",
        "#..#.",
        "#..#.",
        ".##..",
    ],
    'K': [
        "#...#",
        "#..#.",
        "#.#..",
        "##...",
        "#.#..",
        "#..#.",
        "#...#",
    ],
    'L': [
        "#....",
        "#....",
        "#....",
        "#....",
        "#....",
        "#....",
        "#####",
    ],
    'M': [
        "#...#",
        "##.##",
        "#.#.#",
        "#.#.#",
        "#...#",
        "#...#",
        "#...#",
    ],
    'N': [
        "#...#",
        "##..#",
        "#.#.#",
        "#..##",
        "#...#",
        "#...#",
        "#...#",
    ],
    'O': [
        ".###.",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        ".###.",
    ],
    'P': [
        "####.",
        "#...#",
        "#...#",
        "####.",
        "#....",
        "#....",
        "#....",
    ],
    'Q': [
        ".###.",
        "#...#",
        "#...#",
        "#...#",
        "#.#.#",
        "#..#.",
        ".##.#",
    ],
    'R': [
        "####.",
        "#...#",
        "#...#",
        "####.",
        "#.#..",
        "#..#.",
        "#...#",
    ],
    'S': [
        ".####",
        "#....",
        "#....",
        ".###.",
        "....#",
        "....#",
        "####.",
    ],
    'T': [
        "#####",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
    ],
    'U': [
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        ".###.",
    ],
    'V': [
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        ".#.#.",
        "..#..",
    ],
    'W': [
        "#...#",
        "#...#",
        "#...#",
        "#.#.#",
        "#.#.#",
        "##.##",
        "#...#",
    ],
    'X': [
        "#...#",
        "#...#",
        ".#.#.",
        "..#..",
        ".#.#.",
        "#...#",
        "#...#",
    ],
    'Y': [
        "#...#",
        "#...#",
        ".#.#.",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
    ],
    'Z': [
        "#####",
        "....#",
        "...#.",
        "..#..",
        ".#...",
        "#....",
        "#####",
    ],
    '[': [
        ".###.",
        ".#...",
        ".#...",
        ".#...",
        ".#...",
        ".#...",
        ".###.",
    ],
    '\\': [
        "#....",
        ".#...",
        ".#...",
        "..#..",
        "...#.",
        "...#.",
        "....#",
    ],
    ']': [
        ".###.",
        "...#.",
        "...#.",
        "...#.",
        "...#.",
        "...#.",
        ".###.",
    ],
    '^': [
        "..#..",
        ".#.#.",
        "#...#",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '_': [
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        "#####",
    ],
    '`': [
        ".#...",
        "..#..",
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    'a': [
        ".....",
        ".....",
        ".###.",
        "....#",
        ".####",
        "#...#",
        ".####",
    ],
    'b': [
        "#....",
        "#....",
        "####.",
        "#...#",
        "#...#",
        "#...#",
        "####.",
    ],
    'c': [
        ".....",
        ".....",
        ".####",
        "#....",
        "#....",
        "#....",
        ".####",
    ],
    'd': [
        "....#",
        "....#",
        ".####",
        "#...#",
        "#...#",
        "#...#",
        ".####",
    ],
    'e': [
        ".....",
        ".....",
        ".###.",
        "#...#",
        "#####",
        "#....",
        ".####",
    ],
    'f': [
        "..##.",
        ".#..#",
        ".#...",
        "###..",
        ".#...",
        ".#...",
        ".#...",
    ],
    'g': [
        ".....",
        ".####",
        "#...#",
        "#...#",
        ".####",
        "....#",
        ".###.",
    ],
    'h': [
        "#....",
        "#....",
        "####.",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
    ],
    'i': [
        "..#..",
        ".....",
        ".##..",
        "..#..",
        "..#..",
        "..#..",
        ".###.",
    ],
    'j': [
        "...#.",
        ".....",
        "..##.",
        "...#.",
        "...#.",
        "#..#.",
        ".##..",
    ],
    'k': [
        "#....",
        "#..#.",
        "#.#..",
        "##...",
        "#.#..",
        "#..#.",
        "#...#",
    ],
    'l': [
        ".##..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        ".###.",
    ],
    'm': [
        ".....",
        ".....",
        "##.#.",
        "#.#.#",
        "#.#.#",
        "#...#",
        "#...#",
    ],
    'n': [
        ".....",
        ".....",
        "####.",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
    ],
    'o': [
        ".....",
        ".....",
        ".###.",
        "#...#",
        "#...#",
        "#...#",
        ".###.",
    ],
    'p': [
        ".....",
        "####.",
        "#...#",
        "#...#",
        "####.",
        "#....",
        "#....",
    ],
    'q': [
        ".....",
        ".####",
        "#...#",
        "#...#",
        ".####",
        "....#",
        "....#",
    ],
    'r': [
        ".....",
        ".....",
        "#.###",
        "##...",
        "#....",
        "#....",
        "#....",
    ],
    's': [
        ".....",
        ".....",
        ".####",
        "#....",
        ".###.",
        "....#",
        "####.",
    ],
    't': [
        ".#...",
        ".#...",
        "####.",
        ".#...",
        ".#...",
        ".#..#",
        "..##.",
    ],
    'u': [
        ".....",
        ".....",
        "#...#",
        "#...#",
        "#...#",
        "#..##",
        ".##.#",
    ],
    'v': [
        ".....",
        ".....",
        "#...#",
        "#...#",
        "#...#",
        ".#.#.",
        "..#..",
    ],
    'w': [
        ".....",
        ".....",
        "#...#",
        "#...#",
        "#.#.#",
        "##.##",
        "#...#",
    ],
    'x': [
        ".....",
        ".....",
        "#...#",
        ".#.#.",
        "..#..",
        ".#.#.",
        "#...#",
    ],
    'y': [
        ".....",
        "#...#",
        "#...#",
        "#...#",
        ".####",
        "....#",
        ".###.",
    ],
    'z': [
        ".....",
        ".....",
        "#####",
        "...#.",
        "..#..",
        ".#...",
        "#####",
    ],
    '{': [
        "..##.",
        ".#...",
        ".#...",
        "#....",
        ".#...",
        ".#...",
        "..##.",
    ],
    '|': [
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
        "..#..",
    ],
    '}': [
        ".##..",
        "...#.",
        "...#.",
        "....#",
        "...#.",
        "...#.",
        ".##..",
    ],
    '~': [
        ".....",
        ".....",
        ".#..#",
        "#.##.",
        ".....",
        ".....",
        ".....",
    ],
    # Extra symbols
    '°': [
        ".##..",
        "#..#.",
        ".##..",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '·': [
        ".....",
        ".....",
        ".....",
        "..#..",
        ".....",
        ".....",
        ".....",
    ],
    '•': [
        ".....",
        ".....",
        ".###.",
        ".###.",
        ".###.",
        ".....",
        ".....",
    ],
    '×': [
        ".....",
        "#...#",
        ".#.#.",
        "..#..",
        ".#.#.",
        "#...#",
        ".....",
    ],
    '÷': [
        ".....",
        "..#..",
        ".....",
        "#####",
        ".....",
        "..#..",
        ".....",
    ],
    '–': [
        ".....",
        ".....",
        ".....",
        "#####",
        ".....",
        ".....",
        ".....",
    ],
    '—': [
        ".....",
        ".....",
        ".....",
        "#####",
        ".....",
        ".....",
        ".....",
    ],
    '’': [
        "..#..",
        "..#..",
        ".#...",
        ".....",
        ".....",
        ".....",
        ".....",
    ],
    '€': [
        "..###",
        ".#...",
        "####.",
        ".#...",
        "####.",
        ".#...",
        "..###",
    ],
    '£': [
        "..##.",
        ".#..#",
        ".#...",
        "####.",
        ".#...",
        ".#...",
        "#####",
    ],
    '¥': [
        "#...#",
        ".#.#.",
        "..#..",
        "#####",
        "..#..",
        "#####",
        "..#..",
    ],
    '₹': [
        "#####",
        "...#.",
        "#####",
        ".##..",
        "..#..",
        "...#.",
        "....#",
    ],
    '←': [
        ".....",
        "..#..",
        ".#...",
        "#####",
        ".#...",
        "..#..",
        ".....",
    ],
    '→': [
        ".....",
        "..#..",
        "...#.",
        "#####",
        "...#.",
        "..#..",
        ".....",
    ],
    '↑': [
        "..#..",
        ".###.",
        "#.#.#",
        "..#..",
        "..#..",
        "..#..",
        ".....",
    ],
    '↓': [
        ".....",
        "..#..",
        "..#..",
        "..#..",
        "#.#.#",
        ".###.",
        "..#..",
    ],
    '✓': [
        ".....",
        "....#",
        "...#.",
        "#.#..",
        ".#...",
        ".....",
        ".....",
    ],
    '★': [
        "..#..",
        "..#..",
        "#####",
        ".###.",
        ".###.",
        "#...#",
        ".....",
    ],
    '▲': [
        ".....",
        "..#..",
        ".###.",
        "#####",
        ".....",
        ".....",
        ".....",
    ],
    '▼': [
        ".....",
        "#####",
        ".###.",
        "..#..",
        ".....",
        ".....",
        ".....",
    ],
    '◀': [
        "...#.",
        "..##.",
        ".###.",
        "####.",
        ".###.",
        "..##.",
        "...#.",
    ],
    '▶': [
        ".#...",
        ".##..",
        ".###.",
        ".####",
        ".###.",
        ".##..",
        ".#...",
    ],
    '■': [
        ".....",
        "#####",
        "#####",
        "#####",
        "#####",
        "#####",
        ".....",
    ],
    '□': [
        ".....",
        "#####",
        "#...#",
        "#...#",
        "#...#",
        "#####",
        ".....",
    ],
    '±': [
        "..#..",
        "..#..",
        "#####",
        "..#..",
        ".....",
        "#####",
        ".....",
    ],
    '…': [
        ".....",
        ".....",
        ".....",
        ".....",
        ".....",
        "#.#.#",
        ".....",
    ],
}

# Lower descender shift in rows for classic readability
DESCENDERS = {'g', 'j', 'p', 'q', 'y'}


def calc_checksum(data: bytes) -> int:
    pad = (4 - (len(data) % 4)) % 4
    data = data + b'\x00' * pad
    total = 0
    for i in range(0, len(data), 4):
        total = (total + struct.unpack('>I', data[i:i + 4])[0]) & 0xFFFFFFFF
    return total


def encode_simple_glyph(rows, cell_w=100, cell_h=100, dot_ratio=0.92, y_offset=0):
    """Build a TrueType simple glyph from a 5x7 dot matrix.

    Each lit pixel becomes a crisp clockwise contour (slightly inset by
    dot_ratio for an authentic dot-matrix LCD look!).
    """
    contours = []
    inset = int(round(cell_w * (1.0 - dot_ratio) * 0.5))
    h_rows = len(rows)
    min_x, min_y = 10000, 10000
    max_x, max_y = -10000, -10000

    # For merged horizontal runs we keep solid clean segments, OR crisp dots.
    # Solid 0.90-inset pixel squares give authentic LCD matrix character!
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch != '#':
                continue
            x0 = c * cell_w + inset
            x1 = (c + 1) * cell_w - inset
            # y grows upward in TTF
            y1 = (h_rows - r) * cell_h - inset + y_offset
            y0 = (h_rows - r - 1) * cell_h + inset + y_offset
            # Clockwise winding for outer contour in TrueType: BL -> TL -> TR -> BR
            pts = [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
            contours.append(pts)
            min_x = min(min_x, x0)
            min_y = min(min_y, y0)
            max_x = max(max_x, x1)
            max_y = max(max_y, y1)

    if not contours:
        return b''

    header = struct.pack('>hhhhh', len(contours), min_x, min_y, max_x, max_y)
    end_pts = []
    all_pts = []
    for pts in contours:
        all_pts.extend(pts)
        end_pts.append(len(all_pts) - 1)

    end_pts_bytes = b''.join(struct.pack('>H', p) for p in end_pts)
    instruction_len = struct.pack('>H', 0)

    # Flags: all on-curve (0x01), full 16-bit deltas (0x00)
    flags = bytes([0x01] * len(all_pts))
    xs = bytearray()
    ys = bytearray()
    prev_x = 0
    prev_y = 0
    for x, y in all_pts:
        dx = x - prev_x
        dy = y - prev_y
        xs += struct.pack('>h', dx)
        ys += struct.pack('>h', dy)
        prev_x = x
        prev_y = y

    raw = header + end_pts_bytes + instruction_len + flags + bytes(xs) + bytes(ys)
    if len(raw) % 2:
        raw += b'\x00'
    return raw


def build_ttf(family="SmarterLCD", style="Regular", dot_ratio=0.92, bold=False):
    units_per_em = 1000
    cell_w = 108 if not bold else 112
    cell_h = 110
    advance_w = 6 * cell_w  # 5 cols + 1 col spacing
    ascender = 820
    descender = -180
    line_gap = 100

    # Ordered glyph list: glyph 0 = .notdef, then sorted by code point
    chars = sorted(GLYPHS_5X7.keys(), key=ord)
    glyph_order = ['.notdef'] + chars

    # Build glyf + loca + hmtx
    glyf_chunks = []
    loca_offsets = [0]
    hmtx_entries = []

    notdef_rows = [
        "#####",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#...#",
        "#####",
    ]
    g0 = encode_simple_glyph(notdef_rows, cell_w=cell_w, cell_h=cell_h, dot_ratio=dot_ratio, y_offset=0)
    glyf_chunks.append(g0)
    loca_offsets.append(len(g0))
    hmtx_entries.append((advance_w, 0))

    offset = len(g0)
    for ch in chars:
        rows = GLYPHS_5X7[ch]
        y_off = -cell_h if ch in DESCENDERS else 0
        # Slight horizontal offset so glyphs sit nicely in advance box
        gdata = encode_simple_glyph(rows, cell_w=cell_w, cell_h=cell_h, dot_ratio=dot_ratio, y_offset=y_off)
        glyf_chunks.append(gdata)
        offset += len(gdata)
        loca_offsets.append(offset)
        lsb = int(round(cell_w * (1.0 - dot_ratio) * 0.5)) if gdata else 0
        hmtx_entries.append((advance_w, lsb))

    glyf_table = b''.join(glyf_chunks)
    # loca long format (indexToLocFormat = 1)
    loca_table = b''.join(struct.pack('>I', o) for o in loca_offsets)
    hmtx_table = b''.join(struct.pack('>Hh', adv, lsb) for adv, lsb in hmtx_entries)
    num_glyphs = len(glyph_order)

    # cmap format 4 (Windows Unicode BMP)
    segments = []
    start = None
    prev = None
    gid_start = None
    for idx, ch in enumerate(chars, start=1):
        cp = ord(ch)
        if start is None:
            start = cp
            prev = cp
            gid_start = idx
        elif cp == prev + 1:
            prev = cp
        else:
            segments.append((start, prev, gid_start))
            start = cp
            prev = cp
            gid_start = idx
    if start is not None:
        segments.append((start, prev, gid_start))
    segments.append((0xFFFF, 0xFFFF, 0))

    seg_count = len(segments)
    seg_count_x2 = seg_count * 2
    search_range = 2 * (1 << (seg_count.bit_length() - 1))
    entry_selector = (search_range // 2).bit_length() - 1
    range_shift = seg_count_x2 - search_range

    end_codes = b''.join(struct.pack('>H', e) for _, e, _ in segments)
    start_codes = b''.join(struct.pack('>H', s) for s, _, _ in segments)
    id_deltas = b''.join(
        struct.pack('>h', 1 if s == 0xFFFF else ((g - s + 0x10000) & 0xFFFF) - (0x10000 if ((g - s + 0x10000) & 0xFFFF) >= 0x8000 else 0))
        for s, _, g in segments
    )
    id_range_offsets = b'\x00\x00' * seg_count

    subtable_body = (
        struct.pack('>HHHH', seg_count_x2, search_range, entry_selector, range_shift)
        + end_codes
        + b'\x00\x00'
        + start_codes
        + id_deltas
        + id_range_offsets
    )
    subtable_fmt4 = struct.pack('>HHH', 4, 6 + len(subtable_body), 0) + subtable_body
    # Header with 2 encodings pointing to same subtable: (0, 3) Unicode and (3, 1) Windows BMP
    cmap_offset = 4 + 2 * 8
    cmap_table = (
        struct.pack('>HH', 0, 2)
        + struct.pack('>HHI', 0, 3, cmap_offset)
        + struct.pack('>HHI', 3, 1, cmap_offset)
        + subtable_fmt4
    )

    # head table (checksumAdjustment patched at end)
    now_epoch = int(time.time()) + 2082844800
    # Build head accurately per OpenType spec (54 bytes)
    head_table = struct.pack(
        '>IIIIHHQQhhhhHHhhh',
        0x00010000,
        0x00010000,
        0,
        0x5F0F3CF5,
        0x000B,
        units_per_em,
        now_epoch,
        now_epoch,
        0, -cell_h, 5 * cell_w, 7 * cell_h,
        1 if bold else 0,  # macStyle
        8,                 # lowestRecPPEM
        2,                 # fontDirectionHint
        1,                 # indexToLocFormat (long)
        0,                 # glyphDataFormat
    )
    assert len(head_table) == 54

    # hhea table (36 bytes)
    hhea_table = struct.pack(
        '>IhhhHhhhhhhHHHHHH',
        0x00010000,
        ascender,
        descender,
        line_gap,
        advance_w,
        0, 0,
        5 * cell_w,
        1, 0, 0,
        0, 0, 0, 0, 0,
        num_glyphs,
    )
    assert len(hhea_table) == 36

    # maxp table v1.0 (32 bytes)
    maxp_table = struct.pack(
        '>IH' + 'H' * 13,
        0x00010000,
        num_glyphs,
        4 * 35, 35, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0,
    )
    assert len(maxp_table) == 32

    # OS/2 table v3 (96 bytes)
    os2_table = struct.pack(
        '>HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHIIhhHHH',
        3,              # version
        advance_w,      # xAvgCharWidth
        700 if bold else 400,  # usWeightClass
        5,              # usWidthClass (normal)
        0,              # fsType (installable)
        350, 350, 0, 50,
        350, 350, 0, 350,
        50, 250,        # strikeoutSize, strikeoutPosition
        0,              # sFamilyClass
        bytes([2, 0, 5, 9, 0, 0, 0, 0, 0, 0]),  # panose monospace
        0x00000003, 0, 0, 0,  # unicode ranges
        b'SMRT',        # achVendID
        (0x0020 if bold else 0x0040),  # fsSelection (BOLD or REGULAR)
        0x0020, 0x2605, # first/last char index
        ascender, descender, line_gap,
        ascender, -descender,
        0, 0,
        5 * cell_h, 7 * cell_h,
        0, 0, 0,
    )
    assert len(os2_table) == 96

    # post table v3.0 (32 bytes)
    post_table = struct.pack(
        '>IihhIIIII',
        0x00030000,
        0,
        -100, 50,
        1,  # isFixedPitch = 1 (monospace!)
        0, 0, 0, 0,
    )
    assert len(post_table) == 32

    # name table
    ps_name = f"{family}-{style}".replace(" ", "")
    full_name = f"{family} {style}"
    name_strings = [
        (1, family),
        (2, style),
        (3, f"1.000;SMRT;{ps_name}"),
        (4, full_name),
        (5, "Version 1.000"),
        (6, ps_name),
    ]
    records = []
    storage = bytearray()
    for plat, enc, lang in [(1, 0, 0), (3, 1, 0x0409)]:
        for nid, val in name_strings:
            encoded = val.encode('utf-16-be') if plat == 3 else val.encode('mac_roman', errors='replace')
            records.append(struct.pack('>HHHHHH', plat, enc, lang, nid, len(encoded), len(storage)))
            storage += encoded
    records.sort(key=lambda r: struct.unpack('>HHHH', r[:8]))
    name_table = struct.pack('>HHH', 0, len(records), 6 + 12 * len(records)) + b''.join(records) + bytes(storage)

    tables = {
        b'OS/2': os2_table,
        b'cmap': cmap_table,
        b'glyf': glyf_table,
        b'head': head_table,
        b'hhea': hhea_table,
        b'hmtx': hmtx_table,
        b'loca': loca_table,
        b'maxp': maxp_table,
        b'name': name_table,
        b'post': post_table,
    }

    sorted_tags = sorted(tables.keys())
    num_tables = len(sorted_tags)
    pow2 = 1 << (num_tables.bit_length() - 1)
    search_range = pow2 * 16
    entry_selector = pow2.bit_length() - 1
    range_shift = num_tables * 16 - search_range

    offset = 12 + 16 * num_tables
    table_records = []
    table_data = bytearray()
    head_offset = 0

    for tag in sorted_tags:
        raw = tables[tag]
        cs = calc_checksum(raw)
        if tag == b'head':
            head_offset = offset
        table_records.append(struct.pack('>4sIII', tag, cs, offset, len(raw)))
        table_data += raw
        pad = (4 - (len(raw) % 4)) % 4
        table_data += b'\x00' * pad
        offset += len(raw) + pad

    sfnt_header = struct.pack('>IHHHH', 0x00010000, num_tables, search_range, entry_selector, range_shift)
    font = bytearray(sfnt_header + b''.join(table_records) + table_data)

    # Patch head.checksumAdjustment (at head_offset + 8)
    adj = (0xB1B0AFBA - calc_checksum(bytes(font))) & 0xFFFFFFFF
    font[head_offset + 8:head_offset + 12] = struct.pack('>I', adj)
    return bytes(font)


def main():
    out_web = "/home/antigravity/smarterphone-ipad/web/assets"
    out_ios = "/home/antigravity/smarterphone-ipad/ios/SmarterPhone/Resources/Fonts"
    os.makedirs(out_web, exist_ok=True)
    os.makedirs(out_ios, exist_ok=True)

    # Regular crisp LCD dot-matrix
    reg = build_ttf("SmarterLCD", "Regular", dot_ratio=0.88, bold=False)
    # Tight solid pixel bold (for headers/hero clock)
    bold = build_ttf("SmarterLCD", "Bold", dot_ratio=1.0, bold=True)

    for folder in (out_web, out_ios):
        with open(os.path.join(folder, "SmarterLCD-Regular.ttf"), "wb") as f:
            f.write(reg)
        with open(os.path.join(folder, "SmarterLCD-Bold.ttf"), "wb") as f:
            f.write(bold)

    # Write a tiny JS module containing base64 fonts for 100% offline/sandbox HTML artifact
    reg_b64 = base64.b64encode(reg).decode("ascii")
    bold_b64 = base64.b64encode(bold).decode("ascii")
    with open(os.path.join(out_web, "fonts.css"), "w") as f:
        f.write(
            "@font-face {\n"
            "  font-family: 'SmarterLCD';\n"
            f"  src: url('SmarterLCD-Regular.ttf') format('truetype');\n"
            "  font-weight: 400;\n"
            "  font-style: normal;\n"
            "  font-display: swap;\n"
            "}\n"
            "@font-face {\n"
            "  font-family: 'SmarterLCD';\n"
            f"  src: url('SmarterLCD-Bold.ttf') format('truetype');\n"
            "  font-weight: 700;\n"
            "  font-style: normal;\n"
            "  font-display: swap;\n"
            "}\n"
        )
    with open("/home/antigravity/smarterphone-ipad/tools/fonts_b64.json", "w") as f:
        import json
        json.dump({"regular": reg_b64, "bold": bold_b64}, f)

    print(f"Generated SmarterLCD-Regular.ttf ({len(reg)} bytes) and SmarterLCD-Bold.ttf ({len(bold)} bytes)")


if __name__ == "__main__":
    main()
