//! The tray icon, drawn in code (a note on a round badge): no resource compiler needed.

use windows::Win32::Graphics::Gdi::{
    CreateBitmap, CreateDIBSection, DeleteObject, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS,
};
use windows::Win32::UI::WindowsAndMessaging::{CreateIconIndirect, HICON, ICONINFO};

/// Coverage (0..1) of the shape at a point in a 0..1 square, sampled 4x4 per pixel.
fn badge(x: f32, y: f32) -> f32 {
    let (dx, dy) = (x - 0.5, y - 0.5);
    if dx * dx + dy * dy <= 0.25 { 1.0 } else { 0.0 }
}

fn note(x: f32, y: f32) -> f32 {
    // tilted oval head
    let (hx, hy) = (x - 0.40, y - 0.68);
    let (rx, ry) = (hx * 0.94 + hy * 0.34, -hx * 0.34 + hy * 0.94);
    let head = (rx / 0.135).powi(2) + (ry / 0.10).powi(2) <= 1.0;
    let stem = (0.495..=0.56).contains(&x) && (0.22..=0.68).contains(&y);
    // flag: a band from the stem top down to the right
    let fx = x - 0.53;
    let flag = (0.0..=0.20).contains(&fx) && {
        let top = 0.22 + fx * 0.75;
        (top..=top + 0.10).contains(&y)
    };
    if head || stem || flag { 1.0 } else { 0.0 }
}

pub fn make(size: i32, active: bool) -> HICON {
    let (r, g, b) = if active { (0x6d, 0x5e, 0xf2) } else { (0x80, 0x80, 0x8c) };
    let mut pixels = vec![0u32; (size * size) as usize];
    let samples = 4;
    for py in 0..size {
        for px in 0..size {
            let (mut bg, mut fg) = (0.0, 0.0);
            for sy in 0..samples {
                for sx in 0..samples {
                    let x = (px as f32 + (sx as f32 + 0.5) / samples as f32) / size as f32;
                    let y = (py as f32 + (sy as f32 + 0.5) / samples as f32) / size as f32;
                    let inside = badge(x, y);
                    bg += inside;
                    fg += inside * note(x, y);
                }
            }
            let n = (samples * samples) as f32;
            let (alpha, white) = (bg / n, fg / n);
            // premultiplied BGRA: the badge colour, with white where the note is
            let mix = |c: u32| ((c as f32 * (alpha - white) + 255.0 * white).round() as u32).min(255);
            let a = (alpha * 255.0).round() as u32;
            pixels[(py * size + px) as usize] = (a << 24) | (mix(r) << 16) | (mix(g) << 8) | mix(b);
        }
    }
    unsafe {
        let header = BITMAPINFOHEADER {
            biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: size,
            biHeight: -size, // top-down
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB.0,
            ..Default::default()
        };
        let info = BITMAPINFO { bmiHeader: header, ..Default::default() };
        let mut bits: *mut std::ffi::c_void = std::ptr::null_mut();
        let Ok(color) = CreateDIBSection(None, &info, DIB_RGB_COLORS, &mut bits, None, 0) else {
            return HICON::default();
        };
        std::ptr::copy_nonoverlapping(pixels.as_ptr(), bits as *mut u32, pixels.len());
        // all-zero AND mask: the alpha channel decides transparency (rows are WORD aligned)
        let mask_bits = vec![0u8; (((size + 15) / 16) * 2 * size) as usize];
        let mask = CreateBitmap(size, size, 1, 1, Some(mask_bits.as_ptr() as *const _));
        let icon_info = ICONINFO { fIcon: true.into(), xHotspot: 0, yHotspot: 0, hbmMask: mask, hbmColor: color };
        let icon = CreateIconIndirect(&icon_info).unwrap_or_default();
        let _ = DeleteObject(color.into());
        let _ = DeleteObject(mask.into());
        icon
    }
}
