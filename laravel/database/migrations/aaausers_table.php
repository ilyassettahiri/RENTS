<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();

            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();

            $table->string('profile_image')->nullable();
            $table->string('phone_number')->nullable();
            $table->date('birthday')->nullable();
            $table->string('gender')->nullable();
            $table->boolean('verified')->default(false)->nullable();

            $table->string('type')->default('customer');

            $table->string('address')->nullable();
            $table->string('city')->nullable();


            $table->boolean('identity_verified')->default(false);
            $table->boolean('business_verified')->default(false);

            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();
            $table->enum('status', ['pending', 'active','verified', 'suspended'])->default('pending')->nullable();

            $table->timestamp('last_login_at')->nullable();
            $table->ipAddress('last_login_ip')->nullable();


            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('users');
    }
};
