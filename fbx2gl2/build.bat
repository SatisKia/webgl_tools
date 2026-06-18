@echo off
gcc -std=c99 -O2 -o ..\fbx2gl2 fbx2gl2.c ufbx.c -lm
pause
