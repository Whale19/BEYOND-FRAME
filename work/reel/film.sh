set -e -o pipefail
export OMP_NUM_THREADS=6
./render | ffmpeg -hide_banner -v error -f rawvideo -pix_fmt rgb24 -s 1920x1080 -framerate 30 -i - -vf 'scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p' -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -threads 6 -preset veryfast -crf 16 -profile:v high -level:v 4.1 -maxrate 14500k -bufsize 22000k -g 60 -movflags +faststart -an -y visuals.mp4
