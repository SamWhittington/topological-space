/** How Chromium is started: on the graphics card, or with SOFTWARE=1 as on machines that have none. */
export const args = process.env.SOFTWARE
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : ['--use-angle=metal', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist'];
