set -e -o pipefail
export OMP_NUM_THREADS=6
dest='../../outputs/课程作业定稿'
main="$dest/胡晨宇_2.5D互动海报合集_高清版.mp4"
small="$dest/胡晨宇_2.5D互动海报合集_提交版.mp4"
ref='../../archive/初版/胡晨宇_2.5D互动海报合集_高清版.mp4'
node type-final.cjs
./render | ffmpeg -hide_banner -v error -f rawvideo -pix_fmt rgb24 -s 1920x1080 -framerate 30 -i - -i "$ref" -map 0:v:0 -map 1:a:0 -map_metadata 1 -vf 'scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p' -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -threads 6 -preset veryfast -crf 16 -profile:v high -level:v 4.1 -maxrate 14500k -bufsize 22000k -g 60 -movflags +faststart -c:a copy -y "$main"
ffmpeg -v error -ss 2.8 -i "$main" -frames:v 1 -q:v 1 -y "$dest/互动海报合集_封面.jpg"
for n in 1 2; do
  args=(-i "$main" -vf 'scale=1280:720:flags=lanczos,format=yuv420p' -c:v libx264 -threads 6 -preset fast -profile:v high -level:v 4.0 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -b:v 3380k -g 60 -pass "$n" -passlogfile final720)
  if [ "$n" = 1 ]; then ffmpeg -v error -y "${args[@]}" -an -f null /dev/null; else ffmpeg -v error -y "${args[@]}" -c:a copy -movflags +faststart "$small";fi
done
for name in "$main" "$small"; do
 ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate -of compact "$name"
 ffmpeg -v error -xerror -i "$name" -map 0:v -map 0:a -f null -
 ffmpeg -v error -i "$name" -map 0:a -c copy -f hash -hash sha256 -
done
ffmpeg -v error -i "$ref" -map 0:a -c copy -f hash -hash sha256 -
ffmpeg -v error -y -i "$small" -vf 'select=eq(n\,75)+eq(n\,1624)+eq(n\,1785),scale=800:450:flags=lanczos,tile=1x3:padding=2:color=black' -frames:v 1 -q:v 1 verify-final.jpg
ffmpeg -v error -y -ss 57 -i "$main" -frames:v 1 -vf 'crop=904:98:948:528' -q:v 1 final-url.png
