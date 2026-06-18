#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "ufbx.h"

char keta[8];

// グローバル
double* g_coord = NULL;
int g_coord_size = 0;
double* g_color = NULL;
int g_color_size = 0;
double* g_map = NULL;
int g_map_size = 0;
double* g_normal = NULL;
int g_normal_size = 0;

// オブジェクト
typedef struct {
	double* coord;
	int coord_size;
	double* color;
	int color_size;
	double* map;
	int map_size;
	double* normal;
	int normal_size;

	int* coord_index;
	int coord_index_size;
	int* map_index;
	int map_index_size;
	int* normal_index;
	int normal_index_size;

	char* material_name;
	double material_diffuse_r;
	double material_diffuse_g;
	double material_diffuse_b;
	double material_ambient_r;
	double material_ambient_g;
	double material_ambient_b;
	double material_emission_r;
	double material_emission_g;
	double material_emission_b;
	double material_specular_r;
	double material_specular_g;
	double material_specular_b;
	double material_shininess;

	double color_r;
	double color_g;
	double color_b;
} object_t;
object_t** object;
int object_num;
void add_object() {
	object_t* data;

	object_num++;
	if ( object_num == 1 ) {
		object = (object_t**)malloc(sizeof(object_t*) * object_num);
	} else {
		object = (object_t**)realloc(object, sizeof(object_t*) * object_num);
	}

	data = (object_t*)malloc(sizeof(object_t));
	data->coord = NULL;
	data->coord_size = 0;
	data->color = NULL;
	data->color_size = 0;
	data->map = NULL;
	data->map_size = 0;
	data->normal = NULL;
	data->normal_size = 0;
	data->coord_index = NULL;
	data->coord_index_size = 0;
	data->map_index = NULL;
	data->map_index_size = 0;
	data->normal_index = NULL;
	data->normal_index_size = 0;
	data->material_name = NULL;
	data->material_diffuse_r = 0.0f;
	data->material_diffuse_g = 0.0f;
	data->material_diffuse_b = 0.0f;
	data->material_ambient_r = 0.0f;
	data->material_ambient_g = 0.0f;
	data->material_ambient_b = 0.0f;
	data->material_emission_r = 0.0f;
	data->material_emission_g = 0.0f;
	data->material_emission_b = 0.0f;
	data->material_specular_r = 0.0f;
	data->material_specular_g = 0.0f;
	data->material_specular_b = 0.0f;
	data->material_shininess = 0.0f;
	data->color_r = 1.0f;
	data->color_g = 1.0f;
	data->color_b = 1.0f;
	object[object_num - 1] = data;
}
void add_coord(char* data) {
	if ( object_num == 0 ) {
		g_coord_size++;
		if ( g_coord_size == 1 ) {
			g_coord = (double*)malloc(sizeof(double) * g_coord_size);
		} else {
			g_coord = (double*)realloc(g_coord, sizeof(double) * g_coord_size);
		}
		g_coord[g_coord_size - 1] = atof(data);
	} else {
		object[object_num - 1]->coord_size++;
		if ( object[object_num - 1]->coord_size == 1 ) {
			object[object_num - 1]->coord = (double*)malloc(sizeof(double) * object[object_num - 1]->coord_size);
		} else {
			object[object_num - 1]->coord = (double*)realloc(object[object_num - 1]->coord, sizeof(double) * object[object_num - 1]->coord_size);
		}
		object[object_num - 1]->coord[object[object_num - 1]->coord_size - 1] = atof(data);
	}
}
void add_color(char* data) {
	if ( object_num == 0 ) {
		g_color_size++;
		if ( g_color_size == 1 ) {
			g_color = (double*)malloc(sizeof(double) * g_color_size);
		} else {
			g_color = (double*)realloc(g_color, sizeof(double) * g_color_size);
		}
		g_color[g_color_size - 1] = atof(data);
	} else {
		object[object_num - 1]->color_size++;
		if ( object[object_num - 1]->color_size == 1 ) {
			object[object_num - 1]->color = (double*)malloc(sizeof(double) * object[object_num - 1]->color_size);
		} else {
			object[object_num - 1]->color = (double*)realloc(object[object_num - 1]->color, sizeof(double) * object[object_num - 1]->color_size);
		}
		object[object_num - 1]->color[object[object_num - 1]->color_size - 1] = atof(data);
	}
}
void add_map(char* data) {
	if ( object_num == 0 ) {
		g_map_size++;
		if ( g_map_size == 1 ) {
			g_map = (double*)malloc(sizeof(double) * g_map_size);
		} else {
			g_map = (double*)realloc(g_map, sizeof(double) * g_map_size);
		}
		g_map[g_map_size - 1] = atof(data);
	} else {
		object[object_num - 1]->map_size++;
		if ( object[object_num - 1]->map_size == 1 ) {
			object[object_num - 1]->map = (double*)malloc(sizeof(double) * object[object_num - 1]->map_size);
		} else {
			object[object_num - 1]->map = (double*)realloc(object[object_num - 1]->map, sizeof(double) * object[object_num - 1]->map_size);
		}
		object[object_num - 1]->map[object[object_num - 1]->map_size - 1] = atof(data);
	}
}
void add_normal(char* data) {
	if ( object_num == 0 ) {
		g_normal_size++;
		if ( g_normal_size == 1 ) {
			g_normal = (double*)malloc(sizeof(double) * g_normal_size);
		} else {
			g_normal = (double*)realloc(g_normal, sizeof(double) * g_normal_size);
		}
		g_normal[g_normal_size - 1] = atof(data);
	} else {
		object[object_num - 1]->normal_size++;
		if ( object[object_num - 1]->normal_size == 1 ) {
			object[object_num - 1]->normal = (double*)malloc(sizeof(double) * object[object_num - 1]->normal_size);
		} else {
			object[object_num - 1]->normal = (double*)realloc(object[object_num - 1]->normal, sizeof(double) * object[object_num - 1]->normal_size);
		}
		object[object_num - 1]->normal[object[object_num - 1]->normal_size - 1] = atof(data);
	}
}

int tri_num;

// 三角形
typedef struct {
	int a, b, c;
} triangle_t;

// 三角形ストリップ
typedef struct {
	int* data;
	int size;
	int capacity;
} strip_t;

void init_strip(strip_t* strip) {
	strip->size = 0;
	strip->capacity = 16;
	strip->data = (int*)malloc(sizeof(int) * strip->capacity);
}
void push(strip_t* strip, int value) {
	if ( strip->size >= strip->capacity ) {
		strip->capacity *= 2;
		strip->data = (int*)realloc(strip->data, sizeof(int) * strip->capacity);
	}
	strip->data[strip->size++] = value;
}
void free_strip(strip_t* strip) {
	free(strip->data);
}

void make_strip1(int* coord_index, int coord_index_size, int coord_offset, strip_t* strip) {
	int i = 0;
	int last_index = -1;
	int last_vertex = -1;
	int next_reverse = 0;
	while ( i < coord_index_size ) {
		if ( last_index >= 0 ) {
			// インデックスを2個追加
			push(strip, last_index);
			push(strip, coord_index[i] - 1 - coord_offset);
		}
		if ( coord_index[i + 2] < 0 ) {
			if ( (last_vertex == 4) && (next_reverse == 1) ) {
				// 前回が反転させた四角形の場合、反転させる
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				i += 3;
				next_reverse = 0;
			} else if ( (last_vertex == 3) && (next_reverse == 1) ) {
				// 前回が反転でない三角形の場合、反転させる
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				i += 3;
				next_reverse = 0;
			} else {
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				i += 3;
				next_reverse = 1;
			}
			tri_num++;
			last_vertex = 3;
		} else {
			if ( (last_vertex == 4) && (next_reverse == 1) ) {
				// 前回が反転させた四角形の場合、反転させる
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 3] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				i += 4;
				next_reverse = 1;
			} else if ( (last_vertex == 3) && (next_reverse == 1) ) {
				// 前回が反転でない三角形の場合、反転させる
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 3] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				i += 4;
				next_reverse = 1;
			} else {
				last_index =  coord_index[i    ] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 1] - 1 - coord_offset; push(strip, last_index);
				last_index = -coord_index[i + 3] - 1 - coord_offset; push(strip, last_index);
				last_index =  coord_index[i + 2] - 1 - coord_offset; push(strip, last_index);
				i += 4;
				next_reverse = 0;
			}
			tri_num += 2;
			last_vertex = 4;
		}
	}
}

void make_strip2(int* coord_index, int coord_index_size, int coord_offset, strip_t* result) {
	int i, j, k;

	// まず三角形数を数える
	int num = 0;
	i = 0;
	while ( i < coord_index_size ) {
		if ( coord_index[i + 2] < 0 ) {
			num++;
			i += 3;
		} else {
			num += 2;
			i += 4;
		}
	}

	// 三角形リストを作成
	triangle_t** triangles = (triangle_t**)malloc(sizeof(triangle_t*) * num);
	num = 0;
	i = 0;
	while ( i < coord_index_size ) {
		if ( coord_index[i + 2] < 0 ) {
			triangles[num] = (triangle_t*)malloc(sizeof(triangle_t));
			triangles[num]->a =  coord_index[i    ] - 1 - coord_offset;
			triangles[num]->b =  coord_index[i + 1] - 1 - coord_offset;
			triangles[num]->c = -coord_index[i + 2] - 1 - coord_offset;
			num++;
			i += 3;
		} else {
			int a =  coord_index[i    ] - 1 - coord_offset;
			int b =  coord_index[i + 1] - 1 - coord_offset;
			int c = -coord_index[i + 3] - 1 - coord_offset;
			int d =  coord_index[i + 2] - 1 - coord_offset;
			triangles[num] = (triangle_t*)malloc(sizeof(triangle_t));
			triangles[num]->a = a;
			triangles[num]->b = b;
			triangles[num]->c = c;
			num++;
			triangles[num] = (triangle_t*)malloc(sizeof(triangle_t));
			triangles[num]->a = a;
			triangles[num]->b = c;
			triangles[num]->c = d;
			num++;
			i += 4;
		}
	}
	tri_num += num;

	// 複数ストリップ構築
	char* used = (char*)calloc(num, sizeof(char));
	strip_t** strips = (strip_t**)malloc(sizeof(strip_t*) * num);
	int strips_count = 0;
	for ( k = 0; k < num; k++ ) {
		if ( used[k] == 1 ) {
			continue;
		}
		int cur_index = k;
		triangle_t* cur = triangles[cur_index];
		used[cur_index] = 1;
		strips[strips_count] = (strip_t*)malloc(sizeof(strip_t));
		init_strip(strips[strips_count]);
		push(strips[strips_count], cur->a);
		push(strips[strips_count], cur->b);
		push(strips[strips_count], cur->c);
		// ストリップを伸ばす
		char extended = 1;
		while ( extended == 1 ) {
			extended = 0;
			// 末尾2頂点
			int last2[2];
			last2[0] = strips[strips_count]->data[strips[strips_count]->size - 2];
			last2[1] = strips[strips_count]->data[strips[strips_count]->size - 1];
			// 末尾2頂点を共有する未使用三角形を探す
			for ( i = 0; i < num; i++ ) {
				if ( used[i] == 1 || i == cur_index ) {
					continue;
				}
				// 新しい三角形
				int next_triangle[3];
				next_triangle[0] = triangles[i]->a;
				next_triangle[1] = triangles[i]->b;
				next_triangle[2] = triangles[i]->c;
				for ( j = 0; j < 3; j++ ) {
					int a = next_triangle[j];
					int b = next_triangle[(j + 1) % 3];
					if ( (a == last2[0] && b == last2[1]) || (a == last2[1] && b == last2[0]) ) {
						// last2の順に並ぶように新三角形の頂点を並び変える
						int next[3];
						if ( a == last2[0] && b == last2[1] ) {
							next[0] = next_triangle[j];
							next[1] = next_triangle[(j + 1) % 3];
							next[2] = next_triangle[(j + 2) % 3];
						} else {
							next[0] = next_triangle[(j + 1) % 3];
							next[1] = next_triangle[j];
							next[2] = next_triangle[(j + 2) % 3];
						}
						// 追加
						push(strips[strips_count], next[2]);
						used[i] = 1;
						cur_index = i;
						cur = triangles[cur_index];
						cur->a = next[0];
						cur->b = next[1];
						cur->c = next[2];
						extended = 1;
						break;
					}
				}
				if ( extended == 1 ) {
					break;
				}
			}
		}
		strips_count++;
	}

	// 複数ストリップを繋げる
	for ( i = 0; i < strips_count; i++ ) {
		if ( i > 0 ) {
			// 前ストリップの最後の頂点
			int prev = result->data[result->size - 1];
			// 今ストリップの最初の頂点
			int next = strips[i]->data[0];
			// 縮退三角形を挟む
			push(result, prev);
			push(result, next);
			// 前ストリップの長さが奇数なら、もう1つ縮退三角形を挟む
			if ( (strips[i - 1]->size % 2) == 1 ) {
				push(result, next);
			}
		}
		for ( j = 0; j < strips[i]->size; j++ ) {
			push(result, strips[i]->data[j]);
		}
		free_strip(strips[i]);
		free(strips[i]);
	}

	// 後始末
	for ( i = 0; i < num; i++ ) {
		free(triangles[i]);
	}
	free(triangles);
	free(used);
	free(strips);
}

int string_f;
char* f(char* var, double scale) {
	int i, j;
	double v;
	char tmp[32];
	v = atof(var);
	v *= scale;
	sprintf(tmp, keta, v);
	j = -1;
	for ( i = 0; ; i++ ) {
		if ( tmp[i] == '\0' ) {
			break;
		} else if ( tmp[i] == '.' ) {
			j = i;
		} else {
			if ( j >= 0 ) {
				if ( tmp[i] != '0' ) {
					j = i + 1;
				}
			}
		}
	}
	if ( j >= 0 ) {
		tmp[j] = '\0';
	}
	strcpy(var, tmp);
	if ( string_f == 1 ) {
		if ( (var[0] == '-') && (var[1] == '0') ) {
			var[1] = '-';
			if ( var[2] == '\0' ) {
				return &var[2];
			} else {
				return &var[1];
			}
		} else if ( var[0] == '0' ) {
			return &var[1];
		}
	} else {
		if ( (var[0] == '-') && (var[1] == '0') && (var[2] == '\0') ) {
			return &var[1];
		}
	}
	return var;
}
void print_bc(int val) {
	if ( (string_f == 1) && (val == 0) ) {
		printf(",");
	} else {
		printf("%d,", val);
	}
}

static void append_g_double(double** array, int* size, double value) {
	(*size)++;
	if ( *size == 1 ) {
		*array = (double*)malloc(sizeof(double));
	} else {
		*array = (double*)realloc(*array, sizeof(double) * (*size));
	}
	(*array)[*size - 1] = value;
}

static void fill_object_material(object_t* obj, const ufbx_material* mat, double ambient, double diffuse) {
	ufbx_real ambient_factor;
	ufbx_real diffuse_factor;
	ufbx_real emission_factor;
	ufbx_real specular_factor;

	if ( mat == NULL ) {
		return;
	}

	if ( obj->material_name != NULL ) {
		free(obj->material_name);
	}
	obj->material_name = strdup(mat->name.data ? mat->name.data : "");

	ambient_factor = mat->fbx.ambient_factor.has_value ? mat->fbx.ambient_factor.value_real : 1.0;
	diffuse_factor = mat->fbx.diffuse_factor.has_value ? mat->fbx.diffuse_factor.value_real : 1.0;
	emission_factor = mat->fbx.emission_factor.has_value ? mat->fbx.emission_factor.value_real : 1.0;
	specular_factor = mat->fbx.specular_factor.has_value ? mat->fbx.specular_factor.value_real : 1.0;

	obj->material_ambient_r = mat->fbx.ambient_color.value_vec3.x * ambient_factor;
	obj->material_ambient_g = mat->fbx.ambient_color.value_vec3.y * ambient_factor;
	obj->material_ambient_b = mat->fbx.ambient_color.value_vec3.z * ambient_factor;
	obj->material_diffuse_r = mat->fbx.diffuse_color.value_vec3.x * diffuse_factor;
	obj->material_diffuse_g = mat->fbx.diffuse_color.value_vec3.y * diffuse_factor;
	obj->material_diffuse_b = mat->fbx.diffuse_color.value_vec3.z * diffuse_factor;
	obj->material_emission_r = mat->fbx.emission_color.value_vec3.x * emission_factor;
	obj->material_emission_g = mat->fbx.emission_color.value_vec3.y * emission_factor;
	obj->material_emission_b = mat->fbx.emission_color.value_vec3.z * emission_factor;
	obj->material_specular_r = mat->fbx.specular_color.value_vec3.x * specular_factor;
	obj->material_specular_g = mat->fbx.specular_color.value_vec3.y * specular_factor;
	obj->material_specular_b = mat->fbx.specular_color.value_vec3.z * specular_factor;
	obj->material_shininess = mat->fbx.specular_exponent.value_real;

	if ( diffuse != 0.0 ) {
		obj->color_r = obj->material_diffuse_r / diffuse;
		obj->color_g = obj->material_diffuse_g / diffuse;
		obj->color_b = obj->material_diffuse_b / diffuse;
	}
	if ( ambient != 0.0 ) {
		obj->color_r = obj->material_ambient_r / ambient;
		obj->color_g = obj->material_ambient_g / ambient;
		obj->color_b = obj->material_ambient_b / ambient;
	}
}

static void append_local_mesh_attributes(const ufbx_mesh* mesh) {
	size_t i;

	for ( i = 0; i < mesh->vertices.count; i++ ) {
		char tmp[64];
		sprintf(tmp, "%f", mesh->vertices.data[i].x);
		add_coord(tmp);
		sprintf(tmp, "%f", mesh->vertices.data[i].y);
		add_coord(tmp);
		sprintf(tmp, "%f", mesh->vertices.data[i].z);
		add_coord(tmp);
	}

	if ( mesh->vertex_color.exists ) {
		for ( i = 0; i < mesh->vertex_color.values.count; i++ ) {
			ufbx_vec4 c = mesh->vertex_color.values.data[i];
			char tmp[64];
			sprintf(tmp, "%f", c.x);
			add_color(tmp);
			sprintf(tmp, "%f", c.y);
			add_color(tmp);
			sprintf(tmp, "%f", c.z);
			add_color(tmp);
		}
	}

	if ( mesh->vertex_uv.exists ) {
		for ( i = 0; i < mesh->vertex_uv.values.count; i++ ) {
			char tmp[64];
			sprintf(tmp, "%f", mesh->vertex_uv.values.data[i].x);
			add_map(tmp);
			sprintf(tmp, "%f", mesh->vertex_uv.values.data[i].y);
			add_map(tmp);
		}
	}

	if ( mesh->vertex_normal.exists ) {
		for ( i = 0; i < mesh->vertex_normal.values.count; i++ ) {
			char tmp[64];
			sprintf(tmp, "%f", mesh->vertex_normal.values.data[i].x);
			add_normal(tmp);
			sprintf(tmp, "%f", mesh->vertex_normal.values.data[i].y);
			add_normal(tmp);
			sprintf(tmp, "%f", mesh->vertex_normal.values.data[i].z);
			add_normal(tmp);
		}
	}
}

static void append_face_indices(const ufbx_mesh* mesh, uint32_t face_ix, int use_global) {
	ufbx_face face = mesh->faces.data[face_ix];
	size_t j;
	int index;

	for ( j = 0; j < face.num_indices; j++ ) {
		uint32_t corner = face.index_begin + j;
		uint32_t v_idx = mesh->vertex_indices.data[corner];
		char tmp[32];

		sprintf(tmp, "%u", v_idx + 1);
		object[object_num - 1]->coord_index_size++;
		if ( object[object_num - 1]->coord_index_size == 1 ) {
			object[object_num - 1]->coord_index = (int*)malloc(sizeof(int) * object[object_num - 1]->coord_index_size);
		} else {
			object[object_num - 1]->coord_index = (int*)realloc(object[object_num - 1]->coord_index, sizeof(int) * object[object_num - 1]->coord_index_size);
		}
		index = atoi(tmp);
		object[object_num - 1]->coord_index[object[object_num - 1]->coord_index_size - 1] = ((j + 1 == face.num_indices) ? 1 : 0) ? -index : index;

		if ( mesh->vertex_uv.exists ) {
			sprintf(tmp, "%u", mesh->vertex_uv.indices.data[corner] + 1);
			object[object_num - 1]->map_index_size++;
			if ( object[object_num - 1]->map_index_size == 1 ) {
				object[object_num - 1]->map_index = (int*)malloc(sizeof(int) * object[object_num - 1]->map_index_size);
			} else {
				object[object_num - 1]->map_index = (int*)realloc(object[object_num - 1]->map_index, sizeof(int) * object[object_num - 1]->map_index_size);
			}
			object[object_num - 1]->map_index[object[object_num - 1]->map_index_size - 1] = atoi(tmp);
		}

		if ( mesh->vertex_normal.exists ) {
			sprintf(tmp, "%u", mesh->vertex_normal.indices.data[corner] + 1);
			object[object_num - 1]->normal_index_size++;
			if ( object[object_num - 1]->normal_index_size == 1 ) {
				object[object_num - 1]->normal_index = (int*)malloc(sizeof(int) * object[object_num - 1]->normal_index_size);
			} else {
				object[object_num - 1]->normal_index = (int*)realloc(object[object_num - 1]->normal_index, sizeof(int) * object[object_num - 1]->normal_index_size);
			}
			object[object_num - 1]->normal_index[object[object_num - 1]->normal_index_size - 1] = atoi(tmp);
		}
	}

	(void)use_global;
}

int main(int argc, char* argv[]) {
	int i, j, k, l;

	double scale;
	double ambient;
	double diffuse;

	char tmp[64];

	int src_index;
	int dst_index;
	int tmp_size;
	double* tmp_map;
	double* tmp_normal;
	int coord_offset;
	int map_offset;
	int normal_offset;

	strip_t** strips;

	int optimize_level;
	int debug_f;
	int enter_f;
//	int string_f;
	int offset;

	optimize_level = 0;
	debug_f = 0;
	enter_f = 0;
	string_f = 0;
	offset = 0;
	if ( argc > offset + 1 ) {
		if ( stricmp(argv[offset + 1], "-o") == 0 ) {
			optimize_level = 1;
			offset++;
		}
	}
	if ( argc > offset + 1 ) {
		if ( strcmp(argv[offset + 1], "-E") == 0 ) {
			debug_f = 1;
			enter_f = 1;
			offset++;
		} else if ( stricmp(argv[offset + 1], "-e") == 0 ) {
			enter_f = 1;
			offset++;
		} else if ( stricmp(argv[offset + 1], "-s") == 0 ) {
			string_f = 1;
			offset++;
		}
	}

	if ( argc < 6 + offset ) {
		{
			char* szTop = argv[0];
			char* szTmp;
			if ( (szTmp = strrchr(szTop, '\\')) != NULL ) {
				szTop = szTmp + 1;
			}
			if ( (szTmp = strrchr(szTop, '.')) != NULL ) {
				*szTmp = '\0';
			}
			strlwr(szTop);
			printf("usage: %s [-o] [-E|-e|-s] <obj_file> <keta> <scale> <ambient> <diffuse>\n", szTop);
		}
		return 0;
	}

	sprintf(keta, "%%.%df", atoi(argv[2 + offset]));
	scale = atof(argv[3 + offset]);
	ambient = atof(argv[4 + offset]);
	diffuse = atof(argv[5 + offset]);

	object = NULL;
	object_num = 0;

	{
		ufbx_load_opts opts = { 0 };
		ufbx_error error;
		ufbx_scene* scene;

		opts.load_external_files = true;
		opts.generate_missing_normals = true;

		scene = ufbx_load_file(argv[1 + offset], &opts, &error);
		if ( scene == NULL ) {
			fprintf(stderr, "Failed to load OBJ: %s\n", error.description.data);
			return 1;
		}
		{
			size_t mi, pi, fi;
			int use_global = (scene->meshes.count == 1);

			if ( use_global && scene->meshes.count == 1 ) {
				const ufbx_mesh* global_mesh = scene->meshes.data[0];

				for ( fi = 0; fi < global_mesh->vertices.count; fi++ ) {
					append_g_double(&g_coord, &g_coord_size, global_mesh->vertices.data[fi].x);
					append_g_double(&g_coord, &g_coord_size, global_mesh->vertices.data[fi].y);
					append_g_double(&g_coord, &g_coord_size, global_mesh->vertices.data[fi].z);
				}

				if ( global_mesh->vertex_color.exists ) {
					for ( fi = 0; fi < global_mesh->vertex_color.values.count; fi++ ) {
						ufbx_vec4 c = global_mesh->vertex_color.values.data[fi];
						append_g_double(&g_color, &g_color_size, c.x);
						append_g_double(&g_color, &g_color_size, c.y);
						append_g_double(&g_color, &g_color_size, c.z);
					}
				}

				if ( global_mesh->vertex_uv.exists ) {
					for ( fi = 0; fi < global_mesh->vertex_uv.values.count; fi++ ) {
						append_g_double(&g_map, &g_map_size, global_mesh->vertex_uv.values.data[fi].x);
						append_g_double(&g_map, &g_map_size, global_mesh->vertex_uv.values.data[fi].y);
					}
				}

				if ( global_mesh->vertex_normal.exists ) {
					for ( fi = 0; fi < global_mesh->vertex_normal.values.count; fi++ ) {
						append_g_double(&g_normal, &g_normal_size, global_mesh->vertex_normal.values.data[fi].x);
						append_g_double(&g_normal, &g_normal_size, global_mesh->vertex_normal.values.data[fi].y);
						append_g_double(&g_normal, &g_normal_size, global_mesh->vertex_normal.values.data[fi].z);
					}
				}
			}

			for ( mi = 0; mi < scene->meshes.count; mi++ ) {
				const ufbx_mesh* mesh = scene->meshes.data[mi];
				int mesh_use_global = use_global && (mi == 0);

				if ( mesh->material_parts.count > 0 ) {
					for ( pi = 0; pi < mesh->material_parts.count; pi++ ) {
						const ufbx_mesh_part* part = &mesh->material_parts.data[pi];
						ufbx_material* mat = NULL;

						if ( part->num_faces > 0 ) {
							uint32_t face_ix = part->face_indices.data[0];
							if ( mesh->face_material.count > face_ix ) {
								uint32_t mat_ix = mesh->face_material.data[face_ix];
								if ( mat_ix < mesh->materials.count ) {
									mat = mesh->materials.data[mat_ix];
								}
							}
						}

						add_object();
						fill_object_material(object[object_num - 1], mat, ambient, diffuse);
						if ( !mesh_use_global ) {
							append_local_mesh_attributes(mesh);
						}
						for ( fi = 0; fi < part->num_faces; fi++ ) {
							append_face_indices(mesh, part->face_indices.data[fi], mesh_use_global);
						}
					}
				} else {
					ufbx_material* mat = (mesh->materials.count > 0) ? mesh->materials.data[0] : NULL;

					add_object();
					fill_object_material(object[object_num - 1], mat, ambient, diffuse);
					if ( !mesh_use_global ) {
						append_local_mesh_attributes(mesh);
					}
					for ( fi = 0; fi < mesh->faces.count; fi++ ) {
						append_face_indices(mesh, (uint32_t)fi, mesh_use_global);
					}
				}
			}
		}
		ufbx_free_scene(scene);
	}

if ( debug_f == 1 ) {
	printf("/*\n");
	printf("g_coord %d ", g_coord_size);
	for ( j = 0; j < g_coord_size; j++ ) {
		if ( j > 0 ) {
			printf(",");
		}
		printf("%f", g_coord[j]);
	}
	printf("\n");
	printf("g_color %d ", g_color_size);
	for ( j = 0; j < g_color_size; j++ ) {
		if ( j > 0 ) {
			printf(",");
		}
		printf("%f", g_color[j]);
	}
	printf("\n");
	printf("g_map %d ", g_map_size);
	for ( j = 0; j < g_map_size; j++ ) {
		if ( j > 0 ) {
			printf(",");
		}
		printf("%f", g_map[j]);
	}
	printf("\n");
	printf("g_normal %d ", g_normal_size);
	for ( j = 0; j < g_normal_size; j++ ) {
		if ( j > 0 ) {
			printf(",");
		}
		printf("%f", g_normal[j]);
	}
	printf("\n");
	for ( i = 0; i < object_num; i++ ) {
		printf("coord[%d] %d ", i, object[i]->coord_size);
		for ( j = 0; j < object[i]->coord_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%f", object[i]->coord[j]);
		}
		printf("\n");
		printf("color[%d] %d ", i, object[i]->color_size);
		for ( j = 0; j < object[i]->color_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%f", object[i]->color[j]);
		}
		printf("\n");
		printf("map[%d] %d ", i, object[i]->map_size);
		for ( j = 0; j < object[i]->map_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%f", object[i]->map[j]);
		}
		printf("\n");
		printf("normal[%d] %d ", i, object[i]->normal_size);
		for ( j = 0; j < object[i]->normal_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%f", object[i]->normal[j]);
		}
		printf("\n");
		printf("coord_index[%d] %d ", i, object[i]->coord_index_size);
		for ( j = 0; j < object[i]->coord_index_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%d", object[i]->coord_index[j]);
		}
		printf("\n");
		printf("map_index[%d] %d ", i, object[i]->map_index_size);
		for ( j = 0; j < object[i]->map_index_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%d", object[i]->map_index[j]);
		}
		printf("\n");
		printf("normal_index[%d] %d ", i, object[i]->normal_index_size);
		for ( j = 0; j < object[i]->normal_index_size; j++ ) {
			if ( j > 0 ) {
				printf(",");
			}
			printf("%d", object[i]->normal_index[j]);
		}
		printf("\n");
		printf("material_name[%d] %s\n", i, (object[i]->material_name == NULL) ? "NULL" : object[i]->material_name);
		printf("material_diffuse[%d] %f %f %f\n", i, object[i]->material_diffuse_r, object[i]->material_diffuse_g, object[i]->material_diffuse_b);
		printf("material_ambient[%d] %f %f %f\n", i, object[i]->material_ambient_r, object[i]->material_ambient_g, object[i]->material_ambient_b);
		printf("material_emission[%d] %f %f %f\n", i, object[i]->material_emission_r, object[i]->material_emission_g, object[i]->material_emission_b);
		printf("material_specular[%d] %f %f %f\n", i, object[i]->material_specular_r, object[i]->material_specular_g, object[i]->material_specular_b);
		printf("material_shininess[%d] %f\n", i, object[i]->material_shininess);
		printf("color[%d] %f %f %f\n", i, object[i]->color_r, object[i]->color_g, object[i]->color_b);
	}
	printf("*/\n");
}

if ( string_f == 1 ) {
	printf("\"");
}

	// マテリアル
	print_bc(object_num);
	if ( enter_f == 1 ) {
		printf("\n");
	}
	for ( i = 0; i < object_num; i++ ) {
		print_bc(-1);
		printf("-1,");
		sprintf(tmp, "%f", object[i]->material_diffuse_r ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_diffuse_g ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_diffuse_b ); printf("%s,", f(tmp, 1.0f));
		printf("-1,");
		sprintf(tmp, "%f", object[i]->material_ambient_r ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_ambient_g ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_ambient_b ); printf("%s,", f(tmp, 1.0f));
		printf("-1,");
		sprintf(tmp, "%f", object[i]->material_emission_r); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_emission_g); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_emission_b); printf("%s,", f(tmp, 1.0f));
		printf("-1,");
		sprintf(tmp, "%f", object[i]->material_specular_r ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_specular_g ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_specular_b ); printf("%s,", f(tmp, 1.0f));
		sprintf(tmp, "%f", object[i]->material_shininess ); printf("%s,", f(tmp, 1.0f));
		if ( enter_f == 1 ) {
			printf("\n");
		}
	}

	// モデルの平行移動
if ( string_f == 1 ) {
	printf(",,,");
} else {
	printf("0,0,0,");
	if ( enter_f == 1 ) {
		printf("\n");
	}
}

	// モデルの回転
if ( string_f == 1 ) {
	printf(",,,,");
} else {
	printf("0,0,0,0,");
	if ( enter_f == 1 ) {
		printf("\n");
	}
}

	if ( g_map != NULL ) {
		g_map_size = g_coord_size / 3 * 2;
		tmp_map = (double*)malloc(sizeof(double) * g_map_size);
		for ( i = 0; i < object_num; i++ ) {
			for ( j = 0; j < object[i]->coord_index_size; j++ ) {
				src_index = object[i]->map_index[j] - 1;
				dst_index = abs(object[i]->coord_index[j]) - 1;
				tmp_map[dst_index * 2    ] = g_map[src_index * 2    ];
				tmp_map[dst_index * 2 + 1] = g_map[src_index * 2 + 1];
			}
		}
		free(g_map);
		g_map = tmp_map;
	}
	if ( g_normal != NULL ) {
		g_normal_size = g_coord_size / 3 * 3;
		tmp_normal = (double*)malloc(sizeof(double) * g_normal_size);
		for ( i = 0; i < object_num; i++ ) {
			for ( j = 0; j < object[i]->coord_index_size; j++ ) {
				src_index = object[i]->normal_index[j] - 1;
				dst_index = abs(object[i]->coord_index[j]) - 1;
				tmp_normal[dst_index * 3    ] = g_normal[src_index * 3    ];
				tmp_normal[dst_index * 3 + 1] = g_normal[src_index * 3 + 1];
				tmp_normal[dst_index * 3 + 2] = g_normal[src_index * 3 + 2];
			}
		}
		free(g_normal);
		g_normal = tmp_normal;
	}
	for ( i = 0; i < object_num; i++ ) {
		if ( object[i]->map_size > 0 ) {
			tmp_size = object[i]->coord_size / 3 * 2;
			tmp_map = (double*)malloc(sizeof(double) * tmp_size);
			coord_offset = 0;
			map_offset = 0;
			for ( j = i - 1; j >= 0; j-- ) {
				coord_offset += object[j]->coord_size / 3;
				map_offset += object[j]->map_size / 2;
			}
			for ( j = 0; j < object[i]->coord_index_size; j++ ) {
				src_index = object[i]->map_index[j] - 1 - map_offset;
				dst_index = abs(object[i]->coord_index[j]) - 1 - coord_offset;
				tmp_map[dst_index * 2    ] = object[i]->map[src_index * 2    ];
				tmp_map[dst_index * 2 + 1] = object[i]->map[src_index * 2 + 1];
			}
			free(object[i]->map);
			object[i]->map = tmp_map;
		}
	}
	for ( i = 0; i < object_num; i++ ) {
		if ( object[i]->map_size > 0 ) {
			object[i]->map_size = object[i]->coord_size / 3 * 2;
		}
	}
	for ( i = 0; i < object_num; i++ ) {
		if ( object[i]->normal_size > 0 ) {
			tmp_size = object[i]->coord_size / 3 * 3;
			tmp_normal = (double*)malloc(sizeof(double) * tmp_size);
			coord_offset = 0;
			normal_offset = 0;
			for ( j = i - 1; j >= 0; j-- ) {
				coord_offset += object[j]->coord_size / 3;
				normal_offset += object[j]->normal_size / 3;
			}
			for ( j = 0; j < object[i]->coord_index_size; j++ ) {
				src_index = object[i]->normal_index[j] - 1 - normal_offset;
				dst_index = abs(object[i]->coord_index[j]) - 1 - coord_offset;
				tmp_normal[dst_index * 3    ] = object[i]->normal[src_index * 3    ];
				tmp_normal[dst_index * 3 + 1] = object[i]->normal[src_index * 3 + 1];
				tmp_normal[dst_index * 3 + 2] = object[i]->normal[src_index * 3 + 2];
			}
			free(object[i]->normal);
			object[i]->normal = tmp_normal;
		}
	}
	for ( i = 0; i < object_num; i++ ) {
		if ( object[i]->normal_size > 0 ) {
			object[i]->normal_size = object[i]->coord_size / 3 * 3;
		}
	}

	strips = (strip_t**)malloc(sizeof(strip_t*) * object_num);
	tri_num = 0;
	for ( i = 0; i < object_num; i++ ) {
		coord_offset = 0;
		for ( j = i - 1; j >= 0; j-- ) {
			coord_offset += object[j]->coord_size / 3;
		}
		strips[i] = (strip_t*)malloc(sizeof(strip_t));
		init_strip(strips[i]);
		if ( optimize_level == 0 ) {
			make_strip1(object[i]->coord_index, object[i]->coord_index_size, coord_offset, strips[i]);
		} else {
			make_strip2(object[i]->coord_index, object[i]->coord_index_size, coord_offset, strips[i]);
		}
	}

	// 頂点
	if ( g_coord_size > 0 ) {
		print_bc(1);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		print_bc(g_coord_size / 3);
		for ( j = 0; j < g_coord_size / 3; j++ ) {
			sprintf(tmp, "%f", g_coord[j * 3    ]); printf("%s,", f(tmp, scale));
			sprintf(tmp, "%f", g_coord[j * 3 + 1]); printf("%s,", f(tmp, scale));
			sprintf(tmp, "%f", g_coord[j * 3 + 2]); printf("%s,", f(tmp, scale));
		}
		if ( enter_f == 1 ) {
			printf("\n");
		}
	} else {
		print_bc(object_num);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		for ( i = 0; i < object_num; i++ ) {
			print_bc(object[i]->coord_size / 3);
			for ( j = 0; j < object[i]->coord_size / 3; j++ ) {
				sprintf(tmp, "%f", object[i]->coord[j * 3    ]); printf("%s,", f(tmp, scale));
				sprintf(tmp, "%f", object[i]->coord[j * 3 + 1]); printf("%s,", f(tmp, scale));
				sprintf(tmp, "%f", object[i]->coord[j * 3 + 2]); printf("%s,", f(tmp, scale));
			}
			if ( enter_f == 1 ) {
				printf("\n");
			}
		}
	}

	// 法線
	if ( g_normal_size > 0 ) {
		print_bc(1);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		print_bc(g_normal_size / 3);
		for ( j = 0; j < g_normal_size / 3; j++ ) {
			sprintf(tmp, "%f", g_normal[j * 3    ]); printf("%s,", f(tmp, 1.0f));
			sprintf(tmp, "%f", g_normal[j * 3 + 1]); printf("%s,", f(tmp, 1.0f));
			sprintf(tmp, "%f", g_normal[j * 3 + 2]); printf("%s,", f(tmp, 1.0f));
		}
		if ( enter_f == 1 ) {
			printf("\n");
		}
	} else {
		print_bc(object_num);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		for ( i = 0; i < object_num; i++ ) {
			print_bc(object[i]->normal_size / 3);
			for ( j = 0; j < object[i]->normal_size / 3; j++ ) {
				sprintf(tmp, "%f", object[i]->normal[j * 3    ]); printf("%s,", f(tmp, 1.0f));
				sprintf(tmp, "%f", object[i]->normal[j * 3 + 1]); printf("%s,", f(tmp, 1.0f));
				sprintf(tmp, "%f", object[i]->normal[j * 3 + 2]); printf("%s,", f(tmp, 1.0f));
			}
			if ( enter_f == 1 ) {
				printf("\n");
			}
		}
	}

	// 頂点カラー
	if ( g_coord_size > 0 ) {
		print_bc(1);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		print_bc(g_coord_size / 3);
		for ( j = 0; j < g_coord_size / 3; j++ ) {
			if ( g_color_size == 0 ) {
				for ( k = 0; k < object_num; k++ ) {
					for ( l = 0; l < object[k]->coord_index_size; l++ ) {
						if ( j == abs(object[k]->coord_index[l]) - 1 ) {
							sprintf(tmp, "%f", object[k]->color_r); printf("%s,", f(tmp, 1.0f));
							sprintf(tmp, "%f", object[k]->color_g); printf("%s,", f(tmp, 1.0f));
							sprintf(tmp, "%f", object[k]->color_b); printf("%s,", f(tmp, 1.0f));
							break;
						}
					}
					if ( l < object[k]->coord_index_size ) {
						break;
					}
				}
				if ( k >= object_num ) {
					sprintf(tmp, "%f", 0.0f); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", 0.0f); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", 0.0f); printf("%s,", f(tmp, 1.0f));
				}
			} else {
				sprintf(tmp, "%f", g_color[j * 3    ]); printf("%s,", f(tmp, 1.0f));
				sprintf(tmp, "%f", g_color[j * 3 + 1]); printf("%s,", f(tmp, 1.0f));
				sprintf(tmp, "%f", g_color[j * 3 + 2]); printf("%s,", f(tmp, 1.0f));
			}
		}
		if ( enter_f == 1 ) {
			printf("\n");
		}
	} else {
		print_bc(object_num);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		for ( i = 0; i < object_num; i++ ) {
			print_bc(object[i]->coord_size / 3);
			for ( j = 0; j < object[i]->coord_size / 3; j++ ) {
				if ( object[i]->color_size == 0 ) {
					sprintf(tmp, "%f", object[i]->color_r); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", object[i]->color_g); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", object[i]->color_b); printf("%s,", f(tmp, 1.0f));
				} else {
					sprintf(tmp, "%f", object[i]->color[j * 3    ]); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", object[i]->color[j * 3 + 1]); printf("%s,", f(tmp, 1.0f));
					sprintf(tmp, "%f", object[i]->color[j * 3 + 2]); printf("%s,", f(tmp, 1.0f));
				}
			}
			if ( enter_f == 1 ) {
				printf("\n");
			}
		}
	}

	// テクスチャマップ
	if ( g_map_size > 0 ) {
		print_bc(1);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		print_bc(g_map_size / 2);
		for ( j = 0; j < g_map_size / 2; j++ ) {
			sprintf(tmp, "%f", g_map[j * 2    ]); printf("%s,", f(tmp, 1.0f));
			sprintf(tmp, "%f", g_map[j * 2 + 1]); printf("%s,", f(tmp, 1.0f));
		}
		if ( enter_f == 1 ) {
			printf("\n");
		}
	} else {
		print_bc(object_num);
		if ( enter_f == 1 ) {
			printf("\n");
		}
		for ( i = 0; i < object_num; i++ ) {
			print_bc(object[i]->map_size / 2);
			for ( j = 0; j < object[i]->map_size / 2; j++ ) {
				sprintf(tmp, "%f", object[i]->map[j * 2    ]); printf("%s,", f(tmp, 1.0f));
				sprintf(tmp, "%f", object[i]->map[j * 2 + 1]); printf("%s,", f(tmp, 1.0f));
			}
			if ( enter_f == 1 ) {
				printf("\n");
			}
		}
	}

	// 三角形ストリップ
	print_bc(object_num);
	if ( enter_f == 1 ) {
		printf("\n");
	}
	for ( i = 0; i < object_num; i++ ) {
		// 三角形ストリップ毎の平行移動
if ( string_f == 1 ) {
		printf(",,,");
} else {
		printf("0,0,0,");
}
		if ( enter_f == 1 ) {
			printf("\n");
		}

		// 三角形ストリップ毎の回転
if ( string_f == 1 ) {
		printf(",,,,");
} else {
		printf("0,0,0,0,");
}
		if ( enter_f == 1 ) {
			printf("\n");
		}

		print_bc(-1);	// テクスチャ・インデックス
		if ( enter_f == 1 ) {
			printf("\n");
		}
if ( (string_f == 1) && (i == 0) ) {
		printf(",,,,");
} else {
		// 頂点のグループ・インデックス
		if ( g_coord_size > 0 ) {
			if ( string_f == 1 ) {
				printf(",");
			} else {
				printf("0,");
			}
		} else {
			printf("%d,", i);
		}

		// 法線のグループ・インデックス
		if ( g_normal_size > 0 ) {
			if ( string_f == 1 ) {
				printf(",");
			} else {
				printf("0,");
			}
		} else {
			printf("%d,", i);
		}

		// 頂点カラーのグループ・インデックス
		if ( g_coord_size > 0 ) {
			if ( string_f == 1 ) {
				printf(",");
			} else {
				printf("0,");
			}
		} else {
			printf("%d,", i);
		}

		// テクスチャマップのグループ・インデックス
		if ( g_map_size > 0 ) {
			if ( string_f == 1 ) {
				printf(",");
			} else {
				printf("0,");
			}
		} else {
			printf("%d,", i);
		}
}
		if ( enter_f == 1 ) {
			printf("\n");
		}

		if ( (string_f == 1) && (strips[i]->size == 0) ) {
		} else {
			printf("%d", strips[i]->size);
		}
		for ( j = 0; j < strips[i]->size; j++ ) {
			if ( (string_f == 1) && (strips[i]->data[j] == 0) ) {
				printf(",");
			} else {
				printf(",%d", strips[i]->data[j]);
			}
		}
		printf(",");
		if ( enter_f == 1 ) {
			printf("\n");
		}
	}

	// 三角形の数
if ( string_f == 1 ) {
	printf("%d,\"\n", tri_num);
} else {
	printf("%d,\n", tri_num);
}

	// オブジェクト
	for ( i = 0; i < object_num; i++ ) {
		if ( object[i]->coord != NULL ) {
			free(object[i]->coord);
		}
		if ( object[i]->color != NULL ) {
			free(object[i]->color);
		}
		if ( object[i]->map != NULL ) {
			free(object[i]->map);
		}
		if ( object[i]->normal != NULL ) {
			free(object[i]->normal);
		}
		if ( object[i]->coord_index != NULL ) {
			free(object[i]->coord_index);
		}
		if ( object[i]->map_index != NULL ) {
			free(object[i]->map_index);
		}
		if ( object[i]->normal_index != NULL ) {
			free(object[i]->normal_index);
		}
		if ( object[i]->material_name != NULL ) {
			free(object[i]->material_name);
		}
		free(object[i]);
		free_strip(strips[i]);
		free(strips[i]);
	}
	free(object);
	free(strips);

	// グローバル
	if ( g_coord != NULL ) {
		free(g_coord);
	}
	if ( g_color != NULL ) {
		free(g_color);
	}
	if ( g_map != NULL ) {
		free(g_map);
	}
	if ( g_normal != NULL ) {
		free(g_normal);
	}

	return 0;
}
